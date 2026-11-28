export const original = {version:1,id:'old-reading-room',name:'The Old Reading Room',author:'LARP the library',license:'MIT',
  floor:'#594333',wood:'#885d3c',glass:'#819696',rug:'#875d48'};
const moss = {...original,id:'garden-library',name:'Garden Library',floor:'#445546',wood:'#74634c',glass:'#b3cda4',rug:'#556e66'};
const night = {...original,id:'moonlit-archive',name:'Moonlit Archive',floor:'#394056',wood:'#685563',glass:'#9298c0',rug:'#6b5977'};
export const builtins=[original,moss,night];
export function validatePack(input){
  if(!input || input.version!==1 || typeof input.id!=='string' || !/^[a-z0-9][a-z0-9-]{0,47}$/.test(input.id))throw Error('Choose a version 1 room pack with a short lowercase ID.');
  const pack={version:1,id:input.id};
  for(const key of ['name','author','license']){
    const value=input[key];
    if(typeof value!=='string'||!value.trim()||value.length>80)throw Error('The pack needs a valid '+key+'.');
    pack[key]=value.trim();
  }
  for(const key of ['floor','wood','rug','glass']){
    if(typeof input[key]!=='string'||!/^#[0-9a-f]{6}$/i.test(input[key]))throw Error('Choose a six-digit color for '+key+'.');
    pack[key]=input[key];
  }
  return pack;
}
export function available(state){return [...builtins,...(state.packs||[])];}
export function selected(state){return available(state).find(p=>p.id===state.activeRoom)||original;}
export function readCollection(s){
  const packs=s.packs??[];
  if(!Array.isArray(packs)||packs.length>20)throw Error('Room collection is too large.');
  const known=new Set(builtins.map(p=>p.id));
  const checked=packs.map(p=>{const result=validatePack(p);if(known.has(result.id))throw Error('Room IDs must be unique.');known.add(result.id);return result;});
  const activeRoom=s.activeRoom??original.id;
  if(!known.has(activeRoom))throw Error('Selected room is missing.');
  return {packs:checked,activeRoom};
}
