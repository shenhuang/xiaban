// A device has one custom slot. Only the public template ID can be a runner
// in a replay or a room. The local portrait is never a property of a runner.
import {normalizeNickname} from './player-name.js?v=night101';

export const selfKinds=['male','female','heli','bag'];
export const selfKey='xiaban:self-runner';
export const defaultSelfName='自己';
export function selfKind(id) {
  return selfKinds.find(kind=>id==='self-'+kind);
}
export const isSelf=id=>Boolean(selfKind(id));
export function selfRunner(kind) {
  if (!selfKinds.includes(kind)) throw new Error('未知造型');
  return {id:'self-'+kind,name:defaultSelfName,prefix:'self-'+kind+'-',maxLives:3,self:true,
    trait:'自定义角色',description:'跑步三颗心，室内雪场四颗心。'};
}

// Save just the aligned square, without file metadata or a camera roll URL.
// One small record makes a change of costume and portrait atomic.
let draft=null;
export function selfRecord(temporary=false) {
  try {return temporary ? draft : localStorage.getItem(selfKey);}
  catch {return null;}
}
export async function readSelf(temporary=false,record=selfRecord(temporary)) {
  if (!record) return null;
  try {
    const {kind,image,name}=JSON.parse(record);
    if (!selfKinds.includes(kind)) return null;
    // Older profiles have no name. A malformed name never discards a valid photo.
    const profile={kind,name:normalizeNickname(name),photo:null};
    if (image===null) return profile;
    if (typeof image!=='string' || image.length>400000 ||
        !/^data:image\/(png|jpeg);base64,/.test(image)) return null;
    const imageFile=new Image();
    imageFile.src=image;
    await imageFile.decode();
    if (imageFile.naturalWidth!==256 || imageFile.naturalHeight!==256) return null;
    // Use the same opaque drawing surface and resampling path as the editor.
    const photo=document.createElement('canvas');
    photo.width=photo.height=256;
    photo.getContext('2d',{alpha:false}).drawImage(imageFile,0,0);
    return {...profile,photo};
  } catch {return null;}
}

export async function saveSelf(kind,portrait,temporary=false,name='') {
  let image=null;
  if (portrait!=null) {
    const square=document.createElement('canvas');
    square.width=square.height=256;
    square.getContext('2d').drawImage(portrait,0,0,256,256);
    image=square.toDataURL();
  }
  const record=JSON.stringify({kind,image,name:normalizeNickname(name)||undefined});
  const profile=await readSelf(temporary,record);
  if (!profile) throw new Error('照片无法读取，请重新拍摄');
  try {
    if (temporary) draft=record;
    else localStorage.setItem(selfKey,record);
  } catch {throw new Error('本机空间不足或浏览器禁止存储，无法保存角色');}
  return profile;
}

export function deleteSelf(temporary=false) {
  try {
    if (temporary) draft=null;
    else localStorage.removeItem(selfKey);
  } catch {throw new Error('无法删除角色，请检查浏览器存储设置');}
}
