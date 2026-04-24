document.getElementById("codeForm").addEventListener("submit", async function(e) {
    e.preventDefault();
    
    const code = document.getElementById("code").value.trim();
    
    try {
        const member = await Database.getMemberById(code);
        
        if (member && member.id) {
            // Save to session
            localStorage.setItem("loggedInMember", JSON.stringify(member));
            
            alert("Login successful! Welcome back, " + member.name);
            
            // Redirect to POS
            window.location.href = "../FINAL BOSS/index.html";
        } else {
            alert("Invalid Member ID. Please check your code and try again.");
        }
    } catch (error) {
        console.error("Login Error:", error);
        alert("An error occurred during login. Please try again.");
    }
});
