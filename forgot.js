const emailForm = document.getElementById("emailForm");
const message = document.getElementById("message");
const modal = document.getElementById("successModal");
const modalMessage = document.getElementById("modalMessage");
const modalOk = document.getElementById("modalOk");

let generatedCode = "";

emailForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const email = document.getElementById("email").value;

    // Generate 6-digit code
    generatedCode = Math.floor(100000 + Math.random() * 900000).toString();

    const params = {
        user_email: email,
        code: generatedCode
    };

    emailjs.send("service_y9udcdy", "template_rxughee", params)
        .then(() => {
            // Save the generated code for the next page
            localStorage.setItem("verificationCode", generatedCode);

            // Show modal with fade-in
            modalMessage.textContent = "Code sent to your email!";
            modal.classList.add("show");
        })
        .catch((error) => {
            console.error("EmailJS error:", error);
            message.style.color = "#ff7b7b";
            message.textContent = "Failed to send email. Check console.";
        });
});

// Fade-out and redirect when OK is clicked
modalOk.addEventListener("click", function () {
    modal.classList.remove("show");
    // Wait for transition to finish before redirect
    setTimeout(() => {
        window.location.href = "/POS TRANSACTION MANAGEMENT(02-17-2026)/verification/verification.html";
    }, 300); // match CSS transition duration
});

/*codeForm.addEventListener("submit", function(e) {
    e.preventDefault();

    const code = document.getElementById("code").value;

    if (code === generatedCode) {
        message.textContent = "Code verified! You can reset password.";
    } else {
        message.textContent = "Invalid code.";
    }
});*/