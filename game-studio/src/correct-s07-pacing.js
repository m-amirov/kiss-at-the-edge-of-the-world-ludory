// Restore the source C90/C91 checkpoints on four weather/seat prefixes.
export function correctS07Pacing(scenes, text) {
  const nodes = new Map(scenes.map(node=>[node.id,node]));
  const get = id => {
    const node=nodes.get(id);
    if (!node) throw new Error('Missing S07 pacing node '+id);
    return node;
  };
  const put = node => {
    if (nodes.has(node.id)) throw new Error('Duplicate S07 pacing node '+node.id);
    nodes.set(node.id,node);
  };
  const redirect = (id, from, to) => {
    const node=get(id);
    if(node.nextSceneId!==from) throw new Error('Unexpected S07 transition '+id);
    nodes.set(id,{...node,nextSceneId:to});
  };
  const weatherNick={flag:'weather-choice-nick'};
  const seatNick={flag:'s01-seat-nick'};
  const weatherOther={any:[{flag:'weather-choice-erik'},{flag:'weather-choice-damir'}]};
  const seatOther={any:[{flag:'s01-seat-eric'},{flag:'s01-seat-damir'}]};
  const prefixes=[
    ['both',6,{all:[weatherNick,seatNick]}],
    ['weather',5,{all:[weatherNick,seatOther]}],
    ['seat',2,{all:[weatherOther,seatNick]}],
    ['neither',1,{all:[weatherOther,seatOther]}],
  ];
  const gate = (id, options) => put({id,beats:[{id:id+'-choice',type:'choice',
    choices:options.map(([key,when,targetSceneId])=>({id:key,label:text('Продолжить'),when,targetSceneId})),
  }]});
  const common=get('s07-common-a');
  if (common.nextSceneId || common.beats.length!==95 ||
      common.beats.at(-1).id!=='s07-consent-dispatch' ||
      common.beats.slice(0,-1).some(b=>b.type!=='dialogue')) {
    throw new Error('Unexpected S07 common scene');
  }
  for(const [id,count] of [['s07-intro',1],['s07-weather-nick',4],['s07-seat-dispatch',0],['s07-seat-nick',1]]) {
    if(get(id).beats.filter(b=>b.type==='dialogue').length!==count) {
      throw new Error('Unexpected S07 prefix length '+id);
    }
  }

  let start=0, fragment='s07-common-a';
  for(const [choice,threshold,oldExit] of [
    ['s07-c90',38,'s07-c91'],['s07-c91',76,'s08-s07-c90-echo-route'],
  ]) {
    const resume=choice+'-resume';
    const routes=[];
    for(const [key,prefix,condition] of prefixes) {
      const after=threshold-prefix;
      const next='s07-common-after-'+after;
      const boundary='s07-pacing-at-'+after;
      const continuation=prefixes.filter(([,size])=>size!==prefix).map(([other,,when])=>[other,when,next]);
      gate(boundary,[[key,condition,choice],...continuation]);
      const part={id:fragment,beats:common.beats.slice(start,after),nextSceneId:boundary};
      if(fragment===common.id) nodes.set(common.id,{...common,...part});
      else put(part);
      routes.push([key,condition,next]);
      start=after;
      fragment=next;
    }
    gate(resume,routes);
    for(const option of ['a','b']) redirect(choice+'-answer-'+option,oldExit,resume);
  }
  put({id:fragment,beats:common.beats.slice(start)});
  for(const id of ['s07-eric-favorite','s07-eric-music']) redirect(id,'s07-c90','s08-s07-c90-echo-route');
  return [...nodes.values()];
}
