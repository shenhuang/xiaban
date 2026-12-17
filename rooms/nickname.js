// Same tokens on both ends. Only keep joiners and variation selectors inside
// an emoji, never as invisible text in a name. A family can have four people.
const token=/[0-9#*]\uFE0F?\u20E3|\p{Regional_Indicator}{2}|\p{Extended_Pictographic}\uFE0F?\p{Emoji_Modifier}?(?:\u200D\p{Extended_Pictographic}\uFE0F?\p{Emoji_Modifier}?){0,3}|[\p{Script=Han}a-zA-Z0-9 _.,!?~@#$%&*()+/:=·、。「」《》【】-]/gu;

export function normalizeNickname(value) {
  if (typeof value!=='string') return '';
  let name='',width=0;
  const text=value.normalize('NFKC').replace(/[\t\n\r\p{Zs}]+/gu,' ');
  for (const [part] of text.matchAll(token)) {
    if (part===' ' && (!name || name.endsWith(' '))) continue;
    width+=part.length===1 && part.charCodeAt(0)<128 ? 1 : 2;
    if (width>8) break;
    name+=part;
  }
  return name.trimEnd();
}
