// Preserve S17's read thresholds, including the later S22 callback flag.
export function correctS17Pacing(scenes,text) {
  const nodes=new Map(scenes.map(node=>[node.id,node]));
  const get=id=>{
    const node=nodes.get(id);
    if(!node) throw new Error('Missing S17 pacing node '+id);
    return node;
  };
  const put=node=>{
    if(nodes.has(node.id)) throw new Error('Duplicate S17 pacing node '+node.id);
    nodes.set(node.id,node);
  };
  const redirect=(id,from,to)=>{
    const node=get(id);
    if(node.nextSceneId!==from) throw new Error('Unexpected S17 transition '+id);
    nodes.set(id,{...node,nextSceneId:to});
  };
  const choices=[
    ['private',{flag:'nick-failure-private'}],['observed',{flag:'nick-failure-observed'}],
    ['shared',{flag:'nick-failure-shared-file'}],
  ];
  const gate=(id,routes)=>put({id,beats:[{id:id+'-choice',type:'choice',
    choices:routes.map(([key,when,targetSceneId])=>({id:key,label:text('Продолжить'),when,targetSceneId})),
  }]});
  const split=(id,length,from,cut,to,tail)=>{
    const node=get(id);
    if(node.nextSceneId!==from||node.beats.length!==length||node.beats.some(b=>b.type!=='dialogue')) {
      throw new Error('Unexpected S17 manuscript block '+id);
    }
    nodes.set(id,{...node,beats:node.beats.slice(0,cut),nextSceneId:to});
    put({id:tail,beats:node.beats.slice(cut),nextSceneId:from});
  };
  split('s17-intro',27,'s17-n-dispatch',16,'s17-c90','s17-intro-tail');
  for(const [id,count] of [['s17-n-a',5],['s17-n-b',3],['s17-n-c',4],['s17-common-a',1]]) {
    if(get(id).beats.length!==count||get(id).beats.some(b=>b.type!=='dialogue')) {
      throw new Error('Unexpected S17 prefix length '+id);
    }
  }
  // 27 + 5 (private), 27 + 4 + 1 (shared), or 27 + 3 + 1 + 1 (observed).
  redirect('s17-n-a','s17-common-a','s17-c91');
  redirect('s17-common-a','s17-e-dispatch','s17-pacing-common');
  gate('s17-pacing-common',choices.map(([key,when])=>[key,when,key==='shared'?'s17-c91':'s17-e-dispatch']));
  const resume=[
    ['private',choices[0][1],'s17-common-a'],['shared',choices[2][1],'s17-e-dispatch'],
  ];
  for(const [key,flag] of [['a','alice-leads-editor'],['b','alice-leads-shared']]) {
    const id='s17-e-'+key;
    split(id,2,'s17-d-dispatch',1,id+'-pacing',id+'-tail');
    gate(id+'-pacing',choices.map(([kind,when])=>[kind,when,kind==='observed'?'s17-c91':id+'-tail']));
    resume.push(['observed-'+key,{all:[choices[1][1],{flag}]},id+'-tail']);
  }
  gate('s17-c91-resume',resume);
  for(const a of ['a','b']) {
    redirect('s17-c90-answer-'+a,'s17-c91','s17-intro-tail');
    redirect('s17-c91-answer-'+a,'s17-common-b','s17-c91-resume');
  }
  for(const a of ['a','b','c','d']) redirect('s17-group-'+a,'s17-c90','s17-common-b');
  return [...nodes.values()];
}
