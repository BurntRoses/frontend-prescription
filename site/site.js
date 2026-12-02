const favorite = document.querySelector('#favorite');
favorite.disabled = false;
favorite.addEventListener('click', () => {
  const selected = favorite.getAttribute('aria-pressed') !== 'true';
  favorite.setAttribute('aria-pressed', String(selected));
  document.querySelector('#favorite-label').textContent = selected ? '已收藏' : '收藏';
});

const choices = Array.from(document.querySelectorAll('.choice'));
for (const choice of choices) {
  choice.setAttribute('aria-controls', choice.dataset.target);
  choice.addEventListener('click', () => {
    for (const option of choices) {
      const selected = option === choice;
      option.setAttribute('aria-pressed', String(selected));
      document.getElementById(option.dataset.target).hidden = !selected;
    }
  });
}

const feedback = document.getElementById('notice');
for (const button of document.querySelectorAll('[data-copy]')) {
  button.disabled = false;
  let timer;
  button.addEventListener('click', async () => {
    const text = document.getElementById(button.dataset.copy);
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(text.textContent);
      button.textContent = '已复制';
      feedback.textContent = button.getAttribute('aria-label').replace('复制', '') + '已复制。';
    } catch {
      text.focus();
      const range = document.createRange();
      range.selectNodeContents(text);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = '手动复制';
      button.dataset.result = 'error';
      feedback.textContent = '文字已选中，可使用系统复制命令。';
    }
    timer = setTimeout(() => {
      button.textContent = '复制';
      delete button.dataset.result;
    }, 2300);
  });
}
