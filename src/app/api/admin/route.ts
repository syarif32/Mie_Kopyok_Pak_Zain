import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { isAdminEmail } from "@/lib/admin-auth";
import { adminStatuses, parseAdminData, type AdminFilter, type AdminResponse, type RejectResponse } from "@/lib/admin";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function respond(body: AdminResponse|RejectResponse, status=200, upstreamMs?:number) {
  return NextResponse.json(body,{status,headers:{"Cache-Control":"private, no-store",Vary:"Cookie", ...(upstreamMs===undefined?{}:{"Server-Timing":"apps_script;dur="+upstreamMs})}});
}

async function handle(request:Request, reject:boolean) {
  try {
    const session=await auth();
    const actorEmail=session?.user?.email?.trim().toLowerCase();
    if(!actorEmail) return respond({ok:false,error:"Silakan masuk sebagai admin."},401);
    if(!isAdminEmail(actorEmail)) return respond({ok:false,error:"Akses admin ditolak."},403);
    let payload:Record<string,unknown>;
    if(reject){
      if(request.headers.get("sec-fetch-site")==="cross-site"||!request.headers.get("content-type")?.toLowerCase().startsWith("application/json"))
        return respond({ok:false,error:"Permintaan tidak diizinkan."},403);
      let data;
      try{data=await request.json();}catch{return respond({ok:false,error:"Permintaan tidak valid."},400);}
      const code=typeof data?.code==="string"?data.code.trim().toUpperCase():"";
      const reason=typeof data?.reason==="string"?data.reason.trim():"";
      if(!/^MKZ-[A-F0-9]{12}$/.test(code)||reason.length<5||reason.length>200)
        return respond({ok:false,error:"Alasan penolakan wajib berisi 5–200 karakter."},400);
      payload={action:"admin_reject",code,reason};
    }else{
      const params=new URL(request.url).searchParams;
      const page=Number(params.get("page")||"1"), status=params.get("status")||"ALL",query=(params.get("query")||"").trim();
      if(!Number.isInteger(page)||page<1||page>100000||query.length>100||!adminStatuses.includes(status as AdminFilter))
        return respond({ok:false,error:"Filter tidak valid."},400);
      payload={action:"admin_list",page,status,query};
    }

    const endpoint=process.env.PROMO_APPS_SCRIPT_URL?.trim(), secret=process.env.PROMO_API_SECRET?.trim();
    if(!endpoint||!secret||!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint)) throw Error("Config");
    const started=performance.now();
    const upstream=await fetch(endpoint,{
      method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({...payload,secret,actorEmail}),
      cache:"no-store",redirect:"follow",signal:AbortSignal.timeout(25000),
    });
    if(!upstream.ok)throw Error("Upstream");
    const result=await upstream.json();
    const upstreamMs=Math.round(performance.now()-started);
    if(result?.ok!==true){
      const known:Record<string,{status:number;error:string}>={
        FORBIDDEN:{status:403,error:"Akun admin belum terdaftar di Apps Script."},
        NOT_FOUND:{status:404,error:"Voucher tidak ditemukan."},
        NOT_ACTIVE:{status:409,error:"Voucher sudah ditukarkan, ditolak, atau kedaluwarsa. Penolakan tidak dapat dilakukan."},
        INVALID:{status:400,error:"Data moderasi tidak valid."},
        BUSY:{status:503,error:"Sistem sedang sibuk. Muat ulang."},
      };
      const problem=known[String(result?.code)];
      if(problem)return respond({ok:false,error:problem.error},problem.status);
      throw Error("Invalid upstream");
    }
    if(reject){
      if(result.code!==payload.code||result.status!=="REJECTED")throw Error("Invalid rejection");
      return respond({ok:true,code:result.code,status:"REJECTED"},200,upstreamMs);
    }
    return respond({ok:true,data:parseAdminData(result.data)},200,upstreamMs);
  }catch{
    return respond({ok:false,error:reject?"Status penolakan belum dapat dipastikan. Muat ulang dan periksa voucher.":"Data moderasi belum dapat dimuat. Coba lagi."},503);
  }
}
export async function GET(request:Request){return handle(request,false);}
export async function POST(request:Request){return handle(request,true);}
