// Leave errors to callers so storage-restricted sessions still get their own status.
export function saveChanged(key,data){
 const encoded=JSON.stringify(data)
 if(localStorage.getItem(key)===encoded)return false
 localStorage.setItem(key,encoded)
 return true
}
export function pref(key,allowed){
 try{const raw=localStorage.getItem('atlas-view-'+key);if(allowed.includes(raw))return raw}catch{}
 return allowed[0]
}
export function remember(key,value){
 try{localStorage.setItem('atlas-view-'+key,String(value));return true}catch{return false}
}

// Capture revisions on load. Reject stale cross-page writes before touching
// either key. This also keeps a restored tab from erasing a newer draft.
export function revisions(...keys){
 const before=new Map()
 try{for(const k of keys)before.set(k,localStorage.getItem(k))}catch{}
 return {
  stale(){return keys.some(k=>before.has(k)&&localStorage.getItem(k)!==before.get(k))},
  write(pairs){
   if(this.stale())throw Error('stale')
   const done=[]
   try{
    for(const [k,data] of pairs)if(saveChanged(k,data))done.push(k)
   }catch(err){
    for(const k of done)if(before.has(k)){
     const v=before.get(k)
     if(v===null)localStorage.removeItem(k)
     else localStorage.setItem(k,v)
    }
    throw err
   }
   for(const k of done)before.set(k,localStorage.getItem(k))
  }
 }
}
