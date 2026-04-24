async function loginUser() {
    const user = document.getElementById("username").value;
    const pass = document.getElementById("password").value;

    try {
        const response = await fetch("../api/login.php", {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: user, password: pass })
        });
        const result = await response.json();

        if (result.success) {
            alert("Login successful!");
            localStorage.setItem("adminUser", JSON.serialize ? JSON.serialize(result) : JSON.stringify(result));
            window.location.href = "../dashboard/dashboard.html";
        } else {
            alert("Invalid username or password!");
        }
    } catch (e) {
        alert("Failed to connect to authentication server.");
    }
    return false;
}


