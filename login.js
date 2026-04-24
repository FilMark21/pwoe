let isRedirecting = false;

function fadeAndRedirect(url) {
    if (isRedirecting) return;
    isRedirecting = true;
    
    const box = document.getElementById('box');
    if (box) {
        box.style.opacity = '0';
        box.style.pointerEvents = 'none'; // Prevent further clicks
    }
    
    setTimeout(() => {
        window.location.href = url;
    }, 400); 
}

document.getElementById('adminBtn').onclick = () => fadeAndRedirect('../login/admin.html');
document.getElementById('guestBtn').onclick = () => fadeAndRedirect('../customer/information.html');
document.getElementById('memberBtn').onclick = () => fadeAndRedirect('../member/member.html');
