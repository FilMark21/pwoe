document.addEventListener("DOMContentLoaded", function () {

    const inputs = document.querySelectorAll("input");
    const submitBtn = document.getElementById("submitBtn");

    const modal = document.getElementById("thankYouModal");
    const okBtn = document.getElementById("okBtn");

    const membershipBtn = document.getElementById("membershipBtn");
    const membershipModal = document.getElementById("membershipModal");
    const closeMembership = document.getElementById("closeMembership");

    const memberModal = document.getElementById("memberGeneratedModal");
    const generatedIdText = document.getElementById("generatedIdText");
    const continueBtn = document.getElementById("continueBtn");

    let selectedMembership = null;



    // ================= SUBMIT =================
    submitBtn.addEventListener("click", async function (e) {
        e.preventDefault();

        let isValid = true;

        for (let input of inputs) {
            if (input.value.trim() === "") {
                input.reportValidity();
                isValid = false;
                break;
            }
        }

        if (!isValid) return;

        let memberId = null;

        // IF MEMBER SELECTED → GENERATE ID
        if (selectedMembership) {
            memberId = Database.generateMemberId();
        }

        const newCustomer = {
            name: document.getElementById("fullName").value,
            email: document.getElementById("customerEmail").value,
            contact: document.getElementById("contactNumber").value,
            location: document.getElementById("deliveryLocation").value,
            date: document.getElementById("orderDate").value,
            membership: selectedMembership,
            memberId: memberId
        };

        // Use Database utility
        try {
            await Database.addCustomer(newCustomer);

            // IF MEMBER → ALSO SAVE TO MEMBERSHIP TABLE
            if (selectedMembership) {
                await Database.addMembership({
                    id: memberId,
                    name: newCustomer.name,
                    email: newCustomer.email,
                    contact: newCustomer.contact,
                    membership: selectedMembership,
                    status: "Active"
                });
            }

            // RESET FORM FIELDS
            inputs.forEach(i => i.value = "");

            // SHOW MODAL BASED ON TYPE
            if (memberId) {
                generatedIdText.textContent = memberId;
                memberModal.style.display = "flex";
            } else {
                modal.style.display = "flex";
            }
        } catch (error) {
            console.error("Database Error:", error);
            alert("Error: " + error.message + "\n\n1. Make sure XAMPP/WAMP is running.\n2. Access this page via http://localhost/...");
        }
    });

    // ================= NON MEMBER MODAL CLOSE =================
    okBtn.addEventListener("click", () => {
        modal.style.display = "none";
        window.location.href = "/POS TRANSACTION MANAGEMENT(02-17-2026)/FINAL BOSS/index.html";
    });

    // ================= MEMBER CONTINUE =================
    continueBtn.addEventListener("click", () => {
        memberModal.style.display = "none";
        window.location.href = "/POS TRANSACTION MANAGEMENT(02-17-2026)/FINAL BOSS/index.html";
    });

    // ================= MEMBERSHIP MODAL =================
    membershipBtn.addEventListener("click", () => {
        membershipModal.classList.add("active");
    });

    closeMembership.addEventListener("click", () => {
        membershipModal.classList.remove("active");
    });

    document.querySelectorAll(".card").forEach(card => {
        card.addEventListener("click", () => {
            selectedMembership = card.textContent.trim();
            alert("You selected: " + selectedMembership);
            membershipModal.classList.remove("active");
        });
    });

});