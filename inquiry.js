// =========================================
// VELVET TANDOOR - INQUIRY FORM
// =========================================

const inquiryForm = document.getElementById("inquiryForm");
const successMessage = document.getElementById("successMessage");


// =========================================
// FORM SUBMIT
// =========================================

inquiryForm.addEventListener("submit", function (event) {

    event.preventDefault();


    // Get form values
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();

    const eventType =
        document.getElementById("eventType").value;

    const eventDate =
        document.getElementById("eventDate").value;

    const guests =
        document.getElementById("guests").value;


    // Basic validation
    if (
        name === "" ||
        email === "" ||
        phone === "" ||
        eventType === "" ||
        eventDate === "" ||
        guests === ""
    ) {

        alert("Please fill in all required fields.");

        return;
    }


    // Show success message
    successMessage.style.display = "flex";


    // Disable button
    const submitButton =
        inquiryForm.querySelector(".submit-btn");

    submitButton.disabled = true;

    submitButton.innerHTML =
        "INQUIRY SENT ✓";


    // Scroll to success message
    successMessage.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });


    // Reset form after a short delay
    setTimeout(() => {

        inquiryForm.reset();

        submitButton.disabled = false;

        submitButton.innerHTML =
            'SEND INQUIRY <span>→</span>';

    }, 5000);

});