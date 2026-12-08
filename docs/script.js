const input = document.getElementById('app-id');
const invite = document.getElementById('invite');
const hint = document.getElementById('invite-hint');

input.addEventListener('input', () => {
  const id = input.value.trim();
  const valid = /^\d{17,20}$/.test(id);
  invite.hidden = !valid;
  hint.textContent = valid ? 'Your invite link is ready.' : id ? 'An Application ID is 17 to 20 digits.' : 'The link appears here.';
  if (valid) {
    const query = new URLSearchParams({
      client_id: id,
      scope: 'bot applications.commands',
      permissions: invite.dataset.permissions,
    });
    invite.href = `https://discord.com/oauth2/authorize?${query}`;
  }
});

for (const button of document.querySelectorAll('.copy')) {
  button.addEventListener('click', async () => {
    const text = button.parentElement.querySelector('code').textContent;
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = 'Copied';
    } catch {
      button.textContent = 'Select and copy';
    }
    setTimeout(() => (button.textContent = 'Copy'), 2000);
  });
}
