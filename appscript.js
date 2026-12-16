
// Use the following to include this JavaScript file 
// <script src="script1.js"></script>
document.addEventListener('DOMContentLoaded', () => {
  // ==========================================
  // 1. IMAGE SLIDER FUNCTIONALITY
  // ==========================================
  const slides = document.querySelectorAll('.slides-container .slide');
  const prevBtn = document.getElementById('prevSlideBtn');
  const nextBtn = document.getElementById('nextSlideBtn');

  let currentSlide = 0;

  function showSlide(index) {
    if (!slides || slides.length === 0) return;

    // Reset active class from all slides
    slides.forEach((slide) => {
      slide.classList.remove('active');
    });

    // Circular loop index check
    if (index >= slides.length) {
      currentSlide = 0;
    } else if (index < 0) {
      currentSlide = slides.length - 1;
    } else {
      currentSlide = index;
    }

    // Activate the current slide
    slides[currentSlide].classList.add('active');
  }

  // Next/Prev Buttons Click Event Listeners
  if (nextBtn) {
    nextBtn.addEventListener('click', (e) => {
      e.preventDefault();
      showSlide(currentSlide + 1);
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', (e) => {
      e.preventDefault();
      showSlide(currentSlide - 1);
    });
  }

  // Auto-play slider every 4 seconds
  setInterval(() => {
    showSlide(currentSlide + 1);
  }, 4000);


// /* =========================================================
     //  VELVET TANDOOR
      //PREMIUM MENU DATA
   //========================================================= */
/* =========================================================
   VELVET TANDOOR
   MENU - BACKEND CONNECTED
   ========================================================= */

/*
   IMPORTANT:
   Backend sirf menu data de raha hai.
   Images frontend ke "images" folder se load hongi.

   Example:
   Backend:
   image: "images/Paneer Tikka Angaara.png"

   Frontend:
   /images/Paneer Tikka Angaara.png
*/

let menuData = [];

window.menuData = menuData;

const MENU_API_URL = "https://velvet-tandoor-backend.onrender.com/api/menu";

let currentMenuCategory = "starters";


/* =========================================================
   MENU ELEMENTS
   ========================================================= */

const menuGrid = document.getElementById("menuGrid");
const menuTabs = document.querySelectorAll(".menu-tab");


/* =========================================================
   HELPERS
   ========================================================= */
 
/*
 * Category ko normalize karta hai taaki
 * "South Indian", "south-indian", "south_indian",
 * "South  Indian" sab same ho jayein.
 * "Tandoor & Grills" -> "tandoor-grills"
 */
function normalizeCategory(value) {
    return String(value || "")
        .toLowerCase()
        .trim()
        .replace(/[\s_&]+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");
}
 
/*
 * available field kabhi true/false, kabhi 1/0,
 * kabhi "true"/"false" aa sakta hai.
 */
function isAvailable(value) {
    if (value === undefined || value === null) return true;
    if (typeof value === "string") {
        const v = value.toLowerCase().trim();
        return !(v === "false" || v === "0" || v === "no");
    }
    return Boolean(value);
}
 

/* =========================================================
   IMAGE PATH
   ========================================================= 

function getMenuImage(imagePath) {

    if (!imagePath) {
        return "images/menu-placeholder.png";
    }

    // Agar backend future mein complete URL bheje
    if (
        imagePath.startsWith("http://") ||
        imagePath.startsWith("https://")
    ) {
        return imagePath;
    }

    // Backend se "images/xxx.png" aa raha hai
    // Frontend ke images folder se load hoga
    return imagePath.startsWith("/")
        ? imagePath
        : "/" + imagePath;
} */

function getMenuImage(imagePath) {

    if (!imagePath) {
        return "https://velvet-tandoor-backend.onrender.com/images/menu-placeholder.png";
    }

    if (
        imagePath.startsWith("http://") ||
        imagePath.startsWith("https://")
    ) {
        return imagePath;
    }

    const fileName = imagePath.replace(/^\/?images\//, "");

    return `https://velvet-tandoor-backend.onrender.com/images/${encodeURIComponent(fileName)}`;
}
/* =========================================================
   LOAD MENU FROM BACKEND
   ========================================================= */


async function loadMenuFromBackend() {

    if (!menuGrid) {
        console.error("menuGrid not found!");
        return;
    }

    try {

        menuGrid.innerHTML = `
            <div class="menu-empty">
                Loading our menu...
            </div>
        `;

        const response = await fetch(MENU_API_URL);

        console.log("API STATUS:", response.status);

        if (!response.ok) {
            throw new Error(`Menu API error: ${response.status}`);
        }

        const result = await response.json();

        if (!result.success || !Array.isArray(result.data)) {
            throw new Error("Invalid menu data received from backend.");
        }

        menuData = result.data.map(item => ({

            id: Number(item.id),
            category: item.category,
            name: item.name,
            desc: item.desc,
            price: `£${Number(item.price).toFixed(2)}`,
            image: getMenuImage(item.image),
            type: item.type,
            available: item.available

        }));

        window.menuData = menuData;

// Debug: backend ki categories aur tab ki categories compare karne ke liye
        console.log(
            "BACKEND CATEGORIES:",
            [...new Set(menuData.map(i => i.category))]
        );
        console.log(
            "TAB CATEGORIES:",
            [...menuTabs].map(t => t.dataset.category)
        );
 
        // Jo tab abhi active hai, usi category ko render karo
        const activeTab = document.querySelector(".menu-tab.active");
 
        if (activeTab && activeTab.dataset.category) {
            currentMenuCategory = activeTab.dataset.category;
        }
 
        renderMenu(currentMenuCategory);
    } catch (error) {

        console.error("FAILED TO LOAD MENU:", error);

        menuGrid.innerHTML = `
            <div class="menu-empty">
                Error: ${error.message}
            </div>
        `;
    }
}


/* =========================================================
   MENU RENDER
   ========================================================= */

function renderMenu(category = "starters") {

    if (!menuGrid) return;


    currentMenuCategory = category;


    // Previous menu remove
    menuGrid.innerHTML = "";

    const wanted = normalizeCategory(category);
 
    // Selected category ke items
    const items = menuData.filter(
        item =>
            normalizeCategory(item.category) === wanted &&
            isAvailable(item.available)
    );

    /*
     * Agar category mein item nahi hai
     */

    if (!items.length) {

        console.warn(
            `No items for category "${category}" (normalized: "${wanted}")`
        );

        menuGrid.innerHTML = `
            <div class="menu-empty">
                No dishes are currently available.
            </div>
        `;

        return;
    }


    /*
     * Cards create
     */

    items.forEach(item => {

        const card =
            document.createElement("article");


        card.className = "menu-card";


        card.innerHTML = `

            <div class="menu-card-image">

                <img 
                    src="${getMenuImage(item.image)}"
                    alt="${item.name}"
                    loading="lazy"
                    onerror="
                        this.onerror=null;
                        this.src='images/menu-placeholder.png';
                    "
                >

                <span class="menu-badge">
                    ${item.type}
                </span>

                <span class="menu-price">
                    ${item.price}
                </span>

            </div>


            <div class="menu-card-content">

                <h3>
                    ${item.name}
                </h3>


                <p>
                    ${item.desc}
                </p>


                <div class="dietary">

                    <span class="dietary-dot"></span>

                    Crafted fresh to order

                </div>


                <button
                    class="add-to-cart-btn"
                    data-id="${item.id}"
                    type="button">

                    ADD TO ORDER

                </button>

            </div>

        `;


        menuGrid.appendChild(card);

    });


    /*
     * Existing cart functionality
     * bilkul same rahegi
     */

    setupOrderButtons();


    if (typeof updateOrderButtons === "function") {
        updateOrderButtons();
    }

}


/* =========================================================
   CATEGORY SWITCHING
   ========================================================= */

    menuTabs.forEach(tab => {
 
    tab.addEventListener("click", function () {
 
        // Active tab change
        menuTabs.forEach(button => {
            button.classList.remove("active");
        });
 
        tab.classList.add("active");
 
        // Already loaded data mein category filter hogi
        renderMenu(tab.dataset.category);
 
    });
 
});
 


/* =========================================================
   ADD TO ORDER BUTTON
   ========================================================= */

function setupOrderButtons() {

    const buttons =
        document.querySelectorAll(
            ".add-to-cart-btn"
        );


    buttons.forEach(button => {

        button.onclick = function(e) {

            e.preventDefault();


            const id = Number(this.dataset.id);


            if (!id) return;


            /*
             * Tumhara existing cart function
             * use hoga.
             */

            if (typeof addToCart === "function") {

                addToCart(id);

            }

        };

    });


    if (typeof updateOrderButtons === "function") {
        updateOrderButtons();
    }

}


/* =========================================================
   INITIAL MENU LOAD
   ========================================================= */
        /*
         * IMPORTANT:
         * Yahan local menuData nahi,
         * backend API call hoga.
         */

        loadMenuFromBackend();

  // ==========================================
  // 4. MOBILE NAVIGATION TOGGLE
  // ==========================================
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      navLinks.classList.toggle("active");
    });
  }


  // ==========================================
  // 5. BOOKING FORM SUBMISSION
  // ==========================================
  const bookingForm = document.getElementById('bookingForm');
  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('resName').value;
      const date = document.getElementById('resDate').value;
      const time = document.getElementById('resTime').value;

      alert(`Thank you, ${name}! Your reservation request for ${date} at ${time} has been received.`);
      bookingForm.reset();
    });
  }
});

// yah A Regional Voyage page ki liye hai 
document.addEventListener('DOMContentLoaded', () => {
  const pins = document.querySelectorAll('.map-pin');
  const cards = document.querySelectorAll('.journey-card');

  pins.forEach(pin => {
    pin.addEventListener('click', () => {
      const region = pin.getAttribute('data-region');

      // Reset all active states
      pins.forEach(p => p.classList.remove('active'));
      cards.forEach(c => c.classList.remove('active'));

      // Highlight clicked pin & matching card
      pin.classList.add('active');
      const targetCard = document.querySelector(`.journey-card[data-region="${region}"]`);
      if (targetCard) {
        targetCard.classList.add('active');
      }
    });
  });
});


/* =====================================================
   VELVET TANDOOR
   CULINARY JOURNEY JAVASCRIPT
   NO MAP
===================================================== */

document.addEventListener(
    "DOMContentLoaded",
    () => {


        /* ================= DATA ================= */

        const stories = {

            north: {

                region:
                    "NORTH INDIA",

                title:
                    "Amritsari Butter Chicken",

                history:
                    "Inspired by the rich culinary traditions of Punjab, this beloved dish represents the warmth and generosity of North Indian cooking.",

                craft:
                    "Chicken is first cooked with a smoky tandoori char before being folded into a silky tomato, cashew and fenugreek gravy.",

                flavours: [
                    "Smoky",
                    "Silken",
                    "Rich & Creamy",
                    "Mild Spice"
                ],

                chef:
                    "Best enjoyed with garlic naan or fragrant basmati rice."

            },


            central: {

                region:
                    "CENTRAL INDIA",

                title:
                    "Dal Baati Churma",

                history:
                    "A treasured dish of Rajasthan and the surrounding region, Dal Baati Churma reflects the rustic heritage of India's desert kitchens.",

                craft:
                    "Baati is traditionally baked until golden, generously finished with ghee and served with spiced five-lentil dal and sweet churma.",

                flavours: [
                    "Ghee Rich",
                    "Earthy",
                    "Rustic",
                    "Traditional"
                ],

                chef:
                    "Pair with a cooling yoghurt accompaniment for a balanced experience."

            },


            goa: {

                region:
                    "WEST COAST · GOA",

                title:
                    "Goan Prawn Balchão",

                history:
                    "Goan coastal cuisine carries a distinctive blend of Indian spices and Portuguese influences, celebrated in dishes such as Prawn Balchão.",

                craft:
                    "Juicy king prawns are cooked with dried chilli, spices and coconut vinegar to create a bold, fiery and deeply tangy sauce.",

                flavours: [
                    "Fiery",
                    "Tangy",
                    "Coastal",
                    "Aromatic"
                ],

                chef:
                    "Enjoy with steamed basmati rice to let the vibrant sauce shine."

            },


            south: {

                region:
                    "SOUTH INDIA · KERALA",

                title:
                    "Kerala Coconut Fish Curry",

                history:
                    "Rooted in Kerala's coastal food traditions, this curry celebrates the region's love of fresh seafood, coconut and aromatic spices.",

                craft:
                    "Fresh sea bass is gently simmered with coconut milk, raw mango, mustard seeds and fresh curry leaves.",

                flavours: [
                    "Aromatic",
                    "Coconut",
                    "Tangy",
                    "Gently Spiced"
                ],

                chef:
                    "Best paired with steamed rice or a traditional Kerala-style accompaniment."

            }

        };


        /* ================= ELEMENTS ================= */

        const modal =
            document.getElementById(
                "storyModal"
            );

        const modalClose =
            document.getElementById(
                "modalClose"
            );

        const modalRegion =
            document.getElementById(
                "modalRegion"
            );

        const modalTitle =
            document.getElementById(
                "modalTitle"
            );

        const modalHistory =
            document.getElementById(
                "modalHistory"
            );

        const modalCraft =
            document.getElementById(
                "modalCraft"
            );

        const modalFlavours =
            document.getElementById(
                "modalFlavours"
            );

        const modalChef =
            document.getElementById(
                "modalChef"
            );


        /* ================= STORY BUTTONS ================= */

        const storyButtons =
            document.querySelectorAll(
                ".story-btn"
            );


        storyButtons.forEach(
            function (button) {

                button.addEventListener(
                    "click",
                    function () {

                        const storyId =
                            this.dataset.story;

                        const story =
                            stories[storyId];


                        if (!story) {
                            return;
                        }


                        /* Region */

                        modalRegion.textContent =
                            story.region;


                        /* Title */

                        modalTitle.textContent =
                            story.title;


                        /* History */

                        modalHistory.textContent =
                            story.history;


                        /* Craft */

                        modalCraft.textContent =
                            story.craft;


                        /* Chef */

                        modalChef.textContent =
                            story.chef;


                        /* Flavours */

                        modalFlavours.innerHTML =
                            "";


                        story.flavours.forEach(
                            function (flavour) {

                                const tag =
                                    document.createElement(
                                        "span"
                                    );

                                tag.textContent =
                                    flavour;

                                modalFlavours.appendChild(
                                    tag
                                );

                            }
                        );


                        /* Show modal */

                        modal.classList.add(
                            "show"
                        );


                        /* Stop page scrolling */

                        document.body.style.overflow =
                            "hidden";

                    }
                );

            }
        );


        /* ================= CLOSE MODAL ================= */

        function closeModal() {

            modal.classList.remove(
                "show"
            );

            document.body.style.overflow =
                "";

        }


        /* Close button */

        modalClose.addEventListener(
            "click",
            closeModal
        );


        /* Click outside */

        const overlay =
            document.querySelector(
                ".story-overlay"
            );


        overlay.addEventListener(
            "click",
            closeModal
        );


        /* ESC key */

        document.addEventListener(
            "keydown",
            function (event) {

                if (
                    event.key === "Escape" &&
                    modal.classList.contains(
                        "show"
                    )
                ) {

                    closeModal();

                }

            }
        );

    }
);
/* =====================================================
   VELVET TANDOOR
   DISH BOOKING + PAYMENT SYSTEM
===================================================== */

document.addEventListener("DOMContentLoaded", function () {

    /* ===============================
       ELEMENTS
    =============================== */

    const bookingModal =
        document.getElementById("bookingPaymentModal");

    const bookingOverlay =
        document.getElementById("bookingPaymentOverlay");

    const bookingClose =
        document.getElementById("bookingPaymentClose");

    const bookingForm =
        document.getElementById("dishBookingPaymentForm");

    const selectedDishName =
        document.getElementById("selectedDishName");

    const selectedDishPrice =
        document.getElementById("selectedDishPrice");

    const bookingTotal =
        document.getElementById("bookingTotal");

    const payButtonAmount =
        document.getElementById("payButtonAmount");

    const paymentName =
        document.getElementById("paymentName");

    const paymentEmail =
        document.getElementById("paymentEmail");

    const paymentPhone =
        document.getElementById("paymentPhone");

    const paymentDate =
        document.getElementById("paymentDate");

    const paymentTime =
        document.getElementById("paymentTime");

    const paymentGuests =
        document.getElementById("paymentGuests");

    const cardPaymentDetails =
        document.getElementById("cardPaymentDetails");

    const paypalMessage =
        document.getElementById("paypalMessage");

    const applePayMessage =
        document.getElementById("applePayMessage");

    const bookingSuccess =
        document.getElementById("bookingSuccess");

    const successMessage =
        document.getElementById("successMessage");

    const successDish =
        document.getElementById("successDish");

    const successDate =
        document.getElementById("successDate");

    const successTime =
        document.getElementById("successTime");

    const successClose =
        document.getElementById("successClose");


    /* ===============================
       CURRENT DISH
    =============================== */

    let selectedDish = "";
    let selectedPrice = 0;


    /* ===============================
       OPEN BOOKING MODAL
    =============================== */

    function openBookingModal(dish, price) {

        selectedDish = dish;

        selectedPrice = parseFloat(price);


        selectedDishName.textContent =
            dish;

        selectedDishPrice.textContent =
            `£${selectedPrice.toFixed(2)}`;

        bookingTotal.textContent =
            `£${selectedPrice.toFixed(2)}`;

        payButtonAmount.textContent =
            `£${selectedPrice.toFixed(2)}`;


        /* Reset success screen */

        bookingSuccess.classList.remove("show");

        bookingForm.style.display = "block";


        /* Reset form */

        bookingForm.reset();


        /* Card payment default */

        document.querySelectorAll(
            'input[name="paymentMethod"]'
        ).forEach(function (radio) {

            radio.checked =
                radio.value === "card";

        });


        showPaymentMethod("card");


        /* Minimum date = today */

        const today =
            new Date().toISOString().split("T")[0];

        paymentDate.min = today;


        /* Show modal */

        bookingModal.classList.add("show");

        document.body.style.overflow =
            "hidden";

    }


    /* ===============================
       CLOSE MODAL
    =============================== */

    function closeBookingModal() {

        bookingModal.classList.remove("show");

        document.body.style.overflow =
            "";

    }


    /* ===============================
       PRICE CLICK
    =============================== */

    const clickablePrices =
        document.querySelectorAll(
            ".clickable-price"
        );


    clickablePrices.forEach(function (priceElement) {

        priceElement.addEventListener(
            "click",
            function () {

                const dish =
                    this.dataset.dish;

                const price =
                    this.dataset.price;

                openBookingModal(
                    dish,
                    price
                );

            }
        );

    });


    /* ===============================
       PAYMENT METHOD
    =============================== */

    const paymentMethods =
        document.querySelectorAll(
            'input[name="paymentMethod"]'
        );


    function showPaymentMethod(method) {

        cardPaymentDetails.style.display =
            "none";

        paypalMessage.style.display =
            "none";

        applePayMessage.style.display =
            "none";


        if (method === "card") {

            cardPaymentDetails.style.display =
                "grid";

        }


        if (method === "paypal") {

            paypalMessage.style.display =
                "flex";

        }


        if (method === "applepay") {

            applePayMessage.style.display =
                "flex";

        }

    }


    paymentMethods.forEach(function (radio) {

        radio.addEventListener(
            "change",
            function () {

                showPaymentMethod(
                    this.value
                );

            }
        );

    });


    /* ===============================
       CARD NUMBER FORMATTING
    =============================== */

    const cardNumber =
        document.getElementById(
            "cardNumber"
        );


    if (cardNumber) {

        cardNumber.addEventListener(
            "input",
            function () {

                let value =
                    this.value
                    .replace(/\D/g, "")
                    .substring(0, 16);


                let formatted =
                    value.match(/.{1,4}/g);


                this.value =
                    formatted
                    ? formatted.join(" ")
                    : "";

            }
        );

    }


    /* ===============================
       EXPIRY FORMATTING
    =============================== */

    const cardExpiry =
        document.getElementById(
            "cardExpiry"
        );


    if (cardExpiry) {

        cardExpiry.addEventListener(
            "input",
            function () {

                let value =
                    this.value
                    .replace(/\D/g, "")
                    .substring(0, 4);


                if (value.length >= 3) {

                    value =
                        value.substring(0, 2)
                        + "/"
                        + value.substring(2);

                }


                this.value = value;

            }
        );

    }


    /* ===============================
       CVV ONLY NUMBERS
    =============================== */

    const cardCVV =
        document.getElementById(
            "cardCVV"
        );


    if (cardCVV) {

        cardCVV.addEventListener(
            "input",
            function () {

                this.value =
                    this.value
                    .replace(/\D/g, "")
                    .substring(0, 4);

            }
        );

    }


    /* ===============================
       FORM SUBMIT
    =============================== */

    if (bookingForm) {

        bookingForm.addEventListener(
            "submit",
            function (event) {

                event.preventDefault();


                /* Check selected dish */

                if (!selectedDish || !selectedPrice) {

                    alert(
                        "Please select a dish first."
                    );

                    return;

                }


                /* Selected payment */

                const paymentMethod =
                    document.querySelector(
                        'input[name="paymentMethod"]:checked'
                    ).value;


                /* Card validation */

                if (paymentMethod === "card") {

                    const cardName =
                        document.getElementById(
                            "cardName"
                        ).value.trim();

                    const cardNumberValue =
                        cardNumber.value
                        .replace(/\s/g, "");

                    const expiry =
                        cardExpiry.value.trim();

                    const cvv =
                        cardCVV.value.trim();


                    if (
                        !cardName ||
                        cardNumberValue.length < 16 ||
                        expiry.length < 5 ||
                        cvv.length < 3
                    ) {

                        alert(
                            "Please enter valid card details."
                        );

                        return;

                    }

                }


                /* ==========================
                   GET BOOKING DETAILS
                ========================== */

                const customerName =
                    paymentName.value.trim();

                const customerDate =
                    paymentDate.value;

                const customerTime =
                    paymentTime.value;

                const customerGuests =
                    paymentGuests.value;


                /* Format date */

                let formattedDate =
                    customerDate;


                if (customerDate) {

                    const dateObject =
                        new Date(
                            customerDate
                            + "T00:00:00"
                        );


                    formattedDate =
                        dateObject.toLocaleDateString(
                            "en-GB",
                            {
                                day: "2-digit",
                                month: "short",
                                year: "numeric"
                            }
                        );

                }


                /* ==========================
                   SHOW SUCCESS
                ========================== */

                successDish.textContent =
                    selectedDish;

                successDate.textContent =
                    formattedDate;

                successTime.textContent =
                    customerTime;


                successMessage.textContent =
                    `Thank you, ${customerName}. Your table for ${customerGuests} guests has been reserved. Payment of £${selectedPrice.toFixed(2)} has been recorded for this demo booking.`;


                bookingForm.style.display =
                    "none";

                bookingSuccess.classList.add(
                    "show"
                );


                /* ==========================
                   SAVE DEMO BOOKING
                ========================== */

                const bookingData = {

                    dish: selectedDish,

                    amount: selectedPrice,

                    name: customerName,

                    email:
                        paymentEmail.value,

                    phone:
                        paymentPhone.value,

                    date:
                        customerDate,

                    time:
                        customerTime,

                    guests:
                        customerGuests,

                    paymentMethod:
                        paymentMethod,

                    bookingTime:
                        new Date().toISOString()

                };


                localStorage.setItem(
                    "velvetTandoorLastBooking",
                    JSON.stringify(
                        bookingData
                    )
                );

            }
        );

    }


    /* ===============================
       CLOSE BUTTON
    =============================== */

    if (bookingClose) {

        bookingClose.addEventListener(
            "click",
            closeBookingModal
        );

    }


    /* ===============================
       OVERLAY CLOSE
    =============================== */

    if (bookingOverlay) {

        bookingOverlay.addEventListener(
            "click",
            closeBookingModal
        );

    }


    /* ===============================
       SUCCESS CLOSE
    =============================== */

    if (successClose) {

        successClose.addEventListener(
            "click",
            function () {

                closeBookingModal();

            }
        );

    }


    /* ===============================
       ESC KEY
    =============================== */

    document.addEventListener(
        "keydown",
        function (event) {

            if (
                event.key === "Escape" &&
                bookingModal.classList.contains(
                    "show"
                )
            ) {

                closeBookingModal();

            }

        }
    );


});

// ---------------------------------------------------------
// CART COUNT
// ---------------------------------------------------------

function updateCartUI() {

    const cartCount =
        cart.reduce(
            (total, item) =>
                total + item.quantity,
            0
        );

    const cartElement =
        document.getElementById("cartCount");

    if (cartElement) {
        cartElement.textContent =
            cartCount;
    }
}

// ---------------------------------------------------------
// UPDATE ADD TO ORDER BUTTONS
// ---------------------------------------------------------

function updateOrderButtons() {

    document.querySelectorAll(".add-to-cart-btn").forEach(button => {

        const itemId = button.dataset.id;

        const cartItem = cart.find(
            item => item.id == itemId
        );

        if (cartItem) {

            button.textContent = `+${cartItem.quantity}`;

            button.classList.add("added");

        } else {

            button.textContent = "ADD TO ORDER";

            button.classList.remove("added");
        }
    });
}



// ---------------------------------------------------------
// INITIAL LOAD
// ---------------------------------------------------------

document.addEventListener("DOMContentLoaded", function () {

    updateCartUI();
    updateOrderButtons();

});
/* =========================================================
   VELVET TANDOOR
   CART SYSTEM
   ========================================================= */

let cart = JSON.parse(
    localStorage.getItem("velvetTandoorCart")
) || [];


// =========================================================
// ADD ITEM TO CART
// =========================================================

function addToCart(itemId) {

    const id = Number(itemId);

    const item = window.menuData.find(
        menuItem => menuItem.id === id
    );

    if (!item) {
        console.error("Item not found:", id);
        return;
    }

    const existingItem = cart.find(
        cartItem => cartItem.id === id
    );

    if (existingItem) {

        existingItem.quantity += 1;

    } else {

        cart.push({
            id: item.id,
            name: item.name,
            price: item.price,
            image: item.image,
            quantity: 1
        });

    }

    localStorage.setItem(
        "velvetTandoorCart",
        JSON.stringify(cart)
    );

    updateCartUI();
    updateOrderButtons();
}


// =========================================================
// UPDATE CART COUNT
// =========================================================

function updateCartUI() {

    const cartElement =
        document.getElementById("cartCount");

    if (!cartElement) return;

    const totalCount = cart.reduce(
        (total, item) =>
            total + item.quantity,
        0
    );

    cartElement.textContent =
        totalCount;
}


// =========================================================
// UPDATE ADD TO ORDER BUTTONS
// =========================================================

function updateOrderButtons() {

    document
        .querySelectorAll(".add-to-cart-btn")
        .forEach(button => {

            const itemId =
                Number(button.dataset.id);

            const cartItem =
                cart.find(
                    item => item.id === itemId
                );

            if (cartItem) {

                button.textContent =
                    `+${cartItem.quantity}`;

                button.classList.add("added");

            } else {

                button.textContent =
                    "ADD TO ORDER";

                button.classList.remove("added");

            }

        });
}


// =========================================================
// OPEN CART
// =========================================================

const cartBtn =
    document.getElementById("cartBtn");

const cartModal =
    document.getElementById("cartModal");

const closeCart =
    document.getElementById("closeCart");


if (cartBtn && cartModal) {

    cartBtn.addEventListener(
        "click",
        function () {

            cartModal.classList.add(
                "active"
            );

            renderCartItems();

        }
    );

}


if (closeCart && cartModal) {

    closeCart.addEventListener(
        "click",
        function () {

            cartModal.classList.remove(
                "active"
            );

        }
    );

}


// =========================================================
// RENDER CART ITEMS
// =========================================================

function renderCartItems() {

    const cartItems =
        document.getElementById("cartItems");

    const cartTotal =
        document.getElementById("cartTotal");

    if (!cartItems || !cartTotal) return;


    if (cart.length === 0) {

        cartItems.innerHTML =
            "<p>Your cart is empty.</p>";

        cartTotal.textContent =
            "£0.00";

        return;
    }


    cartItems.innerHTML = "";

    let total = 0;


    cart.forEach(item => {

        const numericPrice =
            parseFloat(
                String(item.price)
                    .replace("£", "")
            );

        const itemTotal =
            numericPrice * item.quantity;

        total += itemTotal;


        const itemRow =
            document.createElement("div");

        itemRow.className =
            "cart-item";


        itemRow.innerHTML = `

            <div class="cart-item-info">

                <strong>
                    ${item.name}
                </strong>

                <span>
                    x${item.quantity}
                </span>

                <small>
                    £${itemTotal.toFixed(2)}
                </small>

            </div>

            <button
                class="remove-btn"
                data-id="${item.id}">
                ×
            </button>

        `;


        cartItems.appendChild(itemRow);

    });


    cartTotal.textContent =
        `£${total.toFixed(2)}`;
}

// =========================================================
// SUBMIT ORDER TO BACKEND
// =========================================================


async function submitOrder(customer) {
    if (!cart.length) {
        alert("Your cart is empty.");
        return;
    }

    const orderData = {
        customer: {
            name: customer.name,
            email: customer.email,
            phone: customer.phone
        },
        items: cart.map(item => ({
            menuItemId: Number(item.id),
            quantity: Number(item.quantity)
        })),
        paymentMethod: "cash",
        notes: ""
    };

    try {
        const response = await fetch(
            "https://velvet-tandoor-backend.onrender.com/api/orders",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(orderData)
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(
                result.message || "Order failed"
            );
        }

        // Clear cart only after successful order creation
        cart = [];
        localStorage.removeItem("velvetTandoorCart");
        updateCartUI();
        updateOrderButtons();
        renderCartItems();

        alert("Order placed successfully! Order ID: " + result.data._id);

        console.log("Saved order:", result.data);

    } catch (error) {
        console.error("Order submission failed:", error);
        alert("Order failed: " + error.message);
    }
}


// =========================================================
// REMOVE ITEM
// =========================================================

document.addEventListener(
    "click",
    function (event) {

        const removeButton =
            event.target.closest(
                ".remove-btn"
            );

        if (!removeButton) return;


        const itemId =
            Number(
                removeButton.dataset.id
            );


        cart = cart.filter(
            item => item.id !== itemId
        );


        localStorage.setItem(
            "velvetTandoorCart",
            JSON.stringify(cart)
        );


        updateCartUI();
        updateOrderButtons();
        renderCartItems();

    }
);


// =========================================================
// INITIAL LOAD
// =========================================================

updateCartUI();
updateOrderButtons();


document.getElementById("checkoutBtn")?.addEventListener("click", async function () {

    if (!cart.length) {
        alert("Your cart is empty!");
        return;
    }

    const name = prompt("Enter your full name:");
    if (!name || !name.trim()) return;

    const email = prompt("Enter your email:");
    if (!email || !email.trim()) return;

    const phone = prompt("Enter your phone number:");
    if (!phone || !phone.trim()) return;

    await submitOrder({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim()
    });

});

