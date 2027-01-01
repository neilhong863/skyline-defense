/* 雲端層：Google 登入、存檔、排行榜。打包成 vendor/cloud.js（npx esbuild，見 README） */
import{initializeApp}from'firebase/app';
import{getAuth,GoogleAuthProvider,signInWithPopup,onAuthStateChanged,signOut,deleteUser}from'firebase/auth';
import{getFirestore,doc,getDoc,setDoc,deleteDoc,updateDoc,collection,query,orderBy,limit,where,getDocs,getCount,runTransaction,serverTimestamp}from'firebase/firestore/lite';
let au,db;
const P=u=>doc(db,'players',u),U=u=>doc(db,'users',u),D=(d,u)=>doc(db,'days',String(d),'scores',u);
window.CLOUD={
 init(cfg,cb){const a=initializeApp(cfg);au=getAuth(a);au.languageCode='zh-TW';db=getFirestore(a);onAuthStateChanged(au,u=>cb(u?u.uid:null))},
 login(){const p=new GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});return signInWithPopup(au,p).then(r=>r.user.uid)},
 logout:()=>signOut(au),
 async load(u){const d=await getDoc(U(u));return d.exists()?{s:d.data().s,r:d.data().r}:null},
 /* 版本不同代表別台裝置寫過：先合併再寫入，避免互相蓋掉 */
 save:(u,s,r,merge)=>runTransaction(db,async t=>{const d=await t.get(U(u)),c=d.exists()?d.data():null;let out=s;if(c&&c.r!==r)out=merge(c.s,s);const n=(c?c.r:0)+1;t.set(U(u),{s:out,r:n,t:serverTimestamp()});return{s:out,r:n}}),
 /* 回傳 hid：照片被管理員禁用時，改用內建圖案繼續同步成績 */
 async pub(u,o){const d=await getDoc(P(u)),h=d.exists()?d.data().hid:0;d.exists()?await updateDoc(P(u),{...o,ph:h?'':o.ph,t:serverTimestamp()}):await setDoc(P(u),{...o,hid:0,t:serverTimestamp()});return h},
 day:(d,u,o)=>setDoc(D(d,u),{...o,t:serverTimestamp()}),
 async top(k,day){const c=day?collection(db,'days',String(day),'scores'):collection(db,'players');const q=await getDocs(query(c,orderBy(k,'desc'),limit(50)));return q.docs.map(d=>({u:d.id,...d.data()}))},
 async rank(k,v,day){const c=day?collection(db,'days',String(day),'scores'):collection(db,'players');return(await getCount(query(c,where(k,'>',v)))).data().count+1},
 report:(to,by)=>setDoc(doc(db,'reports',to+'_'+by),{to,by,t:serverTimestamp()}),
 async admin(u){try{return(await getDoc(doc(db,'admins',u))).exists()}catch(e){return false}},
 async reports(){return(await getDocs(query(collection(db,'reports'),limit(200)))).docs.map(d=>d.data().to)},
 async mod(u,hid,day){await updateDoc(P(u),hid?{hid,ph:''}:{hid});if(hid)await deleteDoc(D(day,u))},
 async wipe(u,day){await Promise.all([deleteDoc(P(u)),deleteDoc(U(u)),day?deleteDoc(D(day,u)):0]);try{await deleteUser(au.currentUser)}catch(e){await signOut(au)}}};
