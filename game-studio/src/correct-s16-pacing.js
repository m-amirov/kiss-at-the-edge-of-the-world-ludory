// Keep the care choice in place; C91 occurs five paragraphs into either answer.
export function correctS16Pacing(scenes,text) {
  const nodes=new Map(scenes.map(node=>[node.id,node]));
  const get=id=>{
    const node=nodes.get(id);
    if(!node) throw new Error('Missing S16 pacing node '+id);
    return node;
  };
  const put=node=>{
    if(nodes.has(node.id)) throw new Error('Duplicate S16 pacing node '+node.id);
    nodes.set(node.id,node);
  };
  const redirect=(id,from,to)=>{
    const node=get(id);
    if(node.nextSceneId!==from) throw new Error('Unexpected S16 transition '+id);
    nodes.set(id,{...node,nextSceneId:to});
  };
  const intro=get('s16-intro'), tea=get('s16-tea'), room=get('s16-room');
  if(intro.nextSceneId||intro.beats.length!==18||intro.beats.at(-1).id!=='s16-care-choice'||
     intro.beats.slice(0,-1).some(b=>b.type!=='dialogue')||tea.beats.length!==9||room.beats.length!==5||
     [...tea.beats,...room.beats].some(b=>b.type!=='dialogue')||
     tea.nextSceneId!=='s16-common'||room.nextSceneId!=='s16-common') throw new Error('Unexpected S16 manuscript');
  nodes.set(intro.id,{...intro,beats:intro.beats.slice(0,11),nextSceneId:'s16-c90'});
  put({id:'s16-intro-tail',beats:intro.beats.slice(11)});
  nodes.set(tea.id,{...tea,beats:tea.beats.slice(0,5),nextSceneId:'s16-c91'});
  put({id:'s16-tea-tail',beats:tea.beats.slice(5),nextSceneId:'s16-common'});
  redirect(room.id,'s16-common','s16-c91');
  put({id:'s16-c91-resume',beats:[{id:'s16-c91-resume-choice',type:'choice',choices:[
    {id:'tea',label:text('Продолжить'),when:{flag:'damir-space-tea'},targetSceneId:'s16-tea-tail'},
    {id:'room',label:text('Продолжить'),when:{flag:'damir-space-room'},targetSceneId:'s16-common'},
  ]}]});
  for(const a of ['a','b']) {
    redirect('s16-c90-answer-'+a,'s16-c91','s16-intro-tail');
    redirect('s16-c91-answer-'+a,'s17-intro','s16-c91-resume');
  }
  redirect('s16-common','s16-c90','s17-intro');
  return [...nodes.values()];
}
