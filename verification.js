const codeForm = document.getElementById("codeForm");
const message = document.getElementById("message");

// Retrieve the code stored in localStorage
let generatedCode = localStorage.getItem("verificationCode");

codeForm.addEventListener("submit", function(e) {
    e.preventDefault();

    const codeInput = document.getElementById("code").value.trim();

    if (codeInput === generatedCode) {
        message.style.color = "#fff"; // success color
        message.textContent = "Code verified! Redirecting...";
        
        setTimeout(() => {
            window.location.href = "/SYSTEM_02-19-2026/POS TRANSACTION MANAGEMENT(02-17-2026)/reset password/reset.html";
        }, 1000);
    } else {
        message.style.color = "#ff7b7b"; // red for warning
        message.textContent = "Invalid code. Please try again.";
        message.style.display = "block"; // make sure visible
    }
});