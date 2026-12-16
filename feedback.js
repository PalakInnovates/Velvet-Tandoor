/* =====================================================
   VELVET TANDOOR
   FEEDBACK FORM
===================================================== */

const feedbackForm =
    document.getElementById("feedbackForm");

const feedbackSuccess =
    document.getElementById("feedbackSuccess");

const ratingButtons =
    document.querySelectorAll(".star-rating button");

const ratingInput =
    document.getElementById("rating");

const ratingLabel =
    document.getElementById("ratingLabel");

const reviewTextarea =
    document.getElementById("review");

const characterCount =
    document.getElementById("characterCount");


/* =====================================================
   STAR RATING
===================================================== */

const ratingNames = {

    1: "Poor",

    2: "Fair",

    3: "Good",

    4: "Very Good",

    5: "Excellent"

};


ratingButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        const selectedRating =
            Number(this.dataset.rating);

        ratingInput.value =
            selectedRating;


        ratingButtons.forEach(function(star) {

            const starRating =
                Number(star.dataset.rating);

            if (starRating <= selectedRating) {

                star.classList.add("active");

            } else {

                star.classList.remove("active");

            }

        });


        ratingLabel.textContent =
            ratingNames[selectedRating];

    });

});


/* =====================================================
   HOVER PREVIEW
===================================================== */

ratingButtons.forEach(function(button) {

    button.addEventListener("mouseenter", function() {

        const hoverRating =
            Number(this.dataset.rating);


        ratingButtons.forEach(function(star) {

            const starRating =
                Number(star.dataset.rating);

            if (starRating <= hoverRating) {

                star.style.color = "#d4a15b";

            } else {

                star.style.color = "";

            }

        });

    });


    button.addEventListener("mouseleave", function() {

        const currentRating =
            Number(ratingInput.value);


        ratingButtons.forEach(function(star) {

            const starRating =
                Number(star.dataset.rating);


            if (starRating <= currentRating) {

                star.style.color = "#e8a13c";

            } else {

                star.style.color = "";

            }

        });

    });

});


/* =====================================================
   CHARACTER COUNTER
===================================================== */

reviewTextarea.addEventListener("input", function() {

    characterCount.textContent =
        this.value.length;

});


/* =====================================================
   FORM SUBMIT
===================================================== */

feedbackForm.addEventListener(
    "submit",
    function(event) {

        event.preventDefault();


        const name =
            document
                .getElementById("name")
                .value
                .trim();


        const email =
            document
                .getElementById("email")
                .value
                .trim();


        const rating =
            Number(ratingInput.value);


        const review =
            reviewTextarea
                .value
                .trim();


        const recommend =
            document.querySelector(
                'input[name="recommend"]:checked'
            );


        /* ================= VALIDATION ================= */

        if (name === "") {

            alert("Please enter your name.");

            return;
        }


        if (rating === 0) {

            alert("Please select a rating.");

            return;
        }


        if (review === "") {

            alert("Please write your feedback.");

            return;
        }


        /* ================= DATA ================= */

        const feedbackData = {

            name: name,

            email: email,

            rating: rating,

            review: review,

            recommend:
                recommend
                    ? recommend.value
                    : "Not specified",

            date:
                new Date().toLocaleDateString(
                    "en-GB"
                )

        };


        /* ================= LOCAL STORAGE ================= */

        let feedbackList =
            JSON.parse(
                localStorage.getItem(
                    "velvetTandoorFeedback"
                )
            ) || [];

      /* Latest review first */

        feedbackList.unshift(feedbackData);
        


        localStorage.setItem(
            "velvetTandoorFeedback",
            JSON.stringify(feedbackList)
        );


        /* ================= SUCCESS ================= */

        feedbackForm.style.display =
            "none";

        feedbackSuccess.style.display =
            "block";


        /* ================= SCROLL ================= */

        feedbackSuccess.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    }
);
/* ==========================================
   LOAD LATEST CUSTOMER REVIEW
========================================== */

function loadLatestReview() {

    const feedbackList =
        JSON.parse(
            localStorage.getItem("velvetTandoorFeedback")
        ) || [];

    const reviewCount =
        document.getElementById("reviewCount");

    const reviewUserName =
        document.getElementById("reviewUserName");

    const reviewUserStars =
        document.getElementById("reviewUserStars");

    const reviewDate =
        document.getElementById("reviewDate");

    const reviewText =
        document.getElementById("reviewText");


    /* Update review count */

    if (reviewCount) {

        reviewCount.textContent =
            967 + feedbackList.length;

    }


    /* No new reviews */

    if (
        feedbackList.length === 0 ||
        !reviewUserName
    ) {

        return;

    }


    /* Get latest review */

    const latestReview =
        feedbackList[0];


    /* Name */

    reviewUserName.textContent =
        latestReview.name;


    /* Rating */

    const rating =
        Number(latestReview.rating);

    reviewUserStars.textContent =
        "★".repeat(rating) +
        "☆".repeat(5 - rating);


    /* Date */

    if (reviewDate) {

        reviewDate.innerHTML =
            `Posted on ${latestReview.date}`;

    }


    /* Review text */

    if (reviewText) {

        reviewText.textContent =
            latestReview.review;

    }

}


/* Run when page loads */

document.addEventListener(
    "DOMContentLoaded",
    loadLatestReview
);