// Shared by single-player, the selfie editor and the room lobby. Only the
// artwork belongs to a particular runner. Selection stays on the button.
export function roleCard(portrait,name,lives=false) {
  const button=document.createElement('button');
  button.type='button';
  button.className='roleCard';
  if (portrait) fillRoleCard(button,portrait,name,lives);
  return button;
}

export function fillRoleCard(button,portrait,name,lives=false) {
  const face=document.createElement('span');
  face.className='runnerFace';
  if (portrait) {
    const art=document.createElement('span');
    art.className='runnerArt';
    art.setAttribute('aria-hidden','true');
    art.append(portrait);
    const label=document.createElement('span');
    label.className='runnerName';
    face.append(art,label);
    if (lives) {
      const row=document.createElement('span');
      row.className='lifePreview';
      row.setAttribute('aria-hidden','true');
      face.append(row);
    }
  } else {
    face.classList.add('selfEmpty');
    face.setAttribute('aria-hidden','true');
    face.textContent='+';
  }
  button.replaceChildren(face);
  if (portrait) nameRoleCard(button,name);
}

export function nameRoleCard(button,name) {
  const label=button.querySelector('.runnerName');
  label.textContent=name;
  // Arcade uses full-width CJK and half-width Latin glyphs. Reserve a
  // little extra space for fallback fonts without special-casing names.
  let width=0;
  for (const char of name) width+=char.charCodeAt(0)<128 ? .55 : 1;
  label.style.setProperty('--name-units',Math.max(1,width));
}
