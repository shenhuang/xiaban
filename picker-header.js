// The same left control and centred title for the three home pickers.
// Only the optional third column (e.g. map count) belongs to the picker.
export function pickerBack(title,id,onBack) {
  const header=title.parentElement;
  header.classList.add('pickerHeader');
  const button=document.createElement('button');
  button.id=id;
  button.type='button';
  button.className='control pickerBack';
  button.setAttribute('aria-label','返回首页');
  button.append(document.createElement('span'));
  button.addEventListener('click',onBack);
  header.prepend(button);
  return button;
}
