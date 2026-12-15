const TARGET_EMAIL = 'kauelopesm@gmail.com';
const form = document.getElementById('contact-form');
const sendMailtoBtn = document.getElementById('send-mailto-btn');
const mailtoLink = document.getElementById('mailto-link');
const statusEl = document.getElementById('form-status');

function buildMailtoUrl() {
    const nome = document.getElementById('nome').value.trim();
    const telefone = document.getElementById('telefone').value.trim();
    const email = document.getElementById('email').value.trim();
    const assunto = document.getElementById('assunto').value;
    const mensagem = document.getElementById('mensagem').value.trim();

    const subject = `[Kauezitos Burger] ${assunto}${nome ? ` - ${nome}` : ''}`;
    const body = [
    `Nome: ${nome || '-'}`,
    `WhatsApp: ${telefone || '-'}`,
    `E-mail: ${email || '-'}`,
    `Assunto: ${assunto}`,
    '',
    'Mensagem:',
    mensagem || '-'
    ].join('\n');

    return `mailto:${TARGET_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

sendMailtoBtn.addEventListener('click', () => {
    if (!form.reportValidity()) return;
    const url = buildMailtoUrl();
    mailtoLink.href = url;
    window.location.href = url;
    statusEl.textContent = 'Abrindo seu aplicativo de e-mail com os dados preenchidos...';
});

form.addEventListener('submit', () => {
    statusEl.textContent = 'Enviando mensagem para kauelopesm@gmail.com...';
});