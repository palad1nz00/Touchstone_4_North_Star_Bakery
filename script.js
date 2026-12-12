const menuCatalog = [
    { id: "sourdough", name: "Signature Country Sourdough", category: "breads", minPrice: 7.50, maxPrice: 9.00 },
    { id: "multigrain", name: "Seeded Multigrain Boule", category: "breads", minPrice: 8.00, maxPrice: 9.50 },
    { id: "focaccia", name: "Rosemary Sea Salt Focaccia", category: "breads", minPrice: 6.50, maxPrice: 12.00 },
    { id: "croissant", name: "Classic Butter Croissant", category: "pastries", minPrice: 3.75, maxPrice: 4.50 },
    { id: "knot", name: "Cinnamon Cardamom Knot", category: "pastries", minPrice: 4.25, maxPrice: 5.00 },
    { id: "danish", name: "Seasonal Fruit Danish", category: "pastries", minPrice: 4.50, maxPrice: 5.50 },
    { id: "vanilla-cake", name: "Vanilla Bean & Berry Layer Cake", category: "cakes", minPrice: 38.00, maxPrice: 65.00 },
    { id: "chocolate-cake", name: "Dark Chocolate Espresso Cake", category: "cakes", minPrice: 42.00, maxPrice: 70.00 },
    { id: "lemon-cake", name: "Lemon Elderflower Celebration Cake", category: "cakes", minPrice: 40.00, maxPrice: 68.00 }
];

let orderBox = [];
let customerInfo = { name: "", email: "" };

const STORAGE_KEYS = {
    orderBox: "northStarOrderBox",
    customerInfo: "northStarCustomerInfo"
};

function loadStoredData() {
    const savedBox = localStorage.getItem(STORAGE_KEYS.orderBox);
    if (savedBox) {
        try {
            orderBox = JSON.parse(savedBox);
        } catch (e) {
            orderBox = [];
        }
    }

    const savedCustomer = localStorage.getItem(STORAGE_KEYS.customerInfo);
    if (savedCustomer) {
        try {
            customerInfo = JSON.parse(savedCustomer);
        } catch (e) {
            customerInfo = { name: "", email: "" };
        }
    }
}

function saveOrderToStorage() {
    localStorage.setItem(STORAGE_KEYS.orderBox, JSON.stringify(orderBox));
}

function saveCustomerToStorage(name, email) {
    customerInfo = { name: name, email: email };
    localStorage.setItem(STORAGE_KEYS.customerInfo, JSON.stringify(customerInfo));
}

function filterMenuItems(selectedCategory) {
    const categorySections = document.querySelectorAll(".product-category");
    const filterButtons = document.querySelectorAll(".filter-btn");

    filterButtons.forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.category === selectedCategory);
    });

    categorySections.forEach((section) => {
        if (selectedCategory === "all" || section.dataset.category === selectedCategory) {
            section.classList.remove("hidden");
        } else {
            section.classList.add("hidden");
        }
    });
}

function addToPreOrder(itemId) {
    const product = menuCatalog.find((item) => item.id === itemId);
    if (!product) return;

    const existing = orderBox.find((entry) => entry.id === itemId);
    if (existing) {
        existing.quantity += 1;
    } else {
        orderBox.push({
            id: product.id,
            name: product.name,
            minPrice: product.minPrice,
            maxPrice: product.maxPrice,
            quantity: 1
        });
    }

    saveOrderToStorage();
    renderPreOrderBox();
}

function removeFromPreOrder(itemId) {
    orderBox = orderBox.filter((entry) => entry.id !== itemId);
    saveOrderToStorage();
    renderPreOrderBox();
}

function clearPreOrderBox() {
    orderBox = [];
    saveOrderToStorage();
    renderPreOrderBox();
}

function renderPreOrderBox() {
    const listEl = document.getElementById("preorder-list");
    const countEl = document.getElementById("preorder-count");
    const totalEl = document.getElementById("preorder-total");

    if (!listEl || !countEl || !totalEl) return;

    listEl.innerHTML = "";
    let totalItems = 0;
    let minTotal = 0;
    let maxTotal = 0;

    if (orderBox.length === 0) {
        const emptyLi = document.createElement("li");
        emptyLi.className = "empty-msg";
        emptyLi.textContent = "Your pre-order box is currently empty. Add items from the menu below.";
        listEl.appendChild(emptyLi);
        countEl.textContent = "0";
        totalEl.textContent = "Estimated Total: $0.00";
        return;
    }

    orderBox.forEach((entry) => {
        totalItems += entry.quantity;
        minTotal += entry.minPrice * entry.quantity;
        maxTotal += entry.maxPrice * entry.quantity;

        const li = document.createElement("li");
        const labelSpan = document.createElement("span");
        labelSpan.textContent = `${entry.quantity}x ${entry.name} ($${(entry.minPrice * entry.quantity).toFixed(2)} – $${(entry.maxPrice * entry.quantity).toFixed(2)})`;

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "remove-btn";
        removeBtn.textContent = "Remove";
        removeBtn.addEventListener("click", () => removeFromPreOrder(entry.id));

        li.appendChild(labelSpan);
        li.appendChild(removeBtn);
        listEl.appendChild(li);
    });

    countEl.textContent = String(totalItems);
    totalEl.textContent = `Estimated Total: $${minTotal.toFixed(2)} – $${maxTotal.toFixed(2)}`;
}

function populateFormFromStorage() {
    const nameInput = document.getElementById("customer-name");
    const emailInput = document.getElementById("customer-email");
    const requestTypeSelect = document.getElementById("request-type");
    const itemDetailsTextarea = document.getElementById("item-details");
    const noticeEl = document.getElementById("storage-notice");

    if (!nameInput || !emailInput || !itemDetailsTextarea) return;

    const messages = [];

    if (customerInfo.name) {
        nameInput.value = customerInfo.name;
    }
    if (customerInfo.email) {
        emailInput.value = customerInfo.email;
    }
    if (customerInfo.name || customerInfo.email) {
        messages.push("Welcome back! Your saved contact details have been restored.");
    }

    if (orderBox.length > 0 && itemDetailsTextarea.value.trim() === "") {
        const formattedLines = orderBox.map((entry) => `- ${entry.quantity}x ${entry.name}`);
        itemDetailsTextarea.value = formattedLines.join("\n");
        if (requestTypeSelect && requestTypeSelect.value === "") {
            requestTypeSelect.value = "pre-order";
        }
        messages.push("Your saved Pre-Order Box items have been pre-filled below.");
    }

    if (noticeEl && messages.length > 0) {
        noticeEl.textContent = messages.join(" ");
    }
}

function setFieldError(inputEl, errorEl, message) {
    if (message) {
        inputEl.classList.add("input-error");
        errorEl.textContent = message;
    } else {
        inputEl.classList.remove("input-error");
        errorEl.textContent = "";
    }
}

function validateOrderForm(event) {
    event.preventDefault();

    const nameInput = document.getElementById("customer-name");
    const emailInput = document.getElementById("customer-email");
    const dateInput = document.getElementById("pickup-date");
    const typeSelect = document.getElementById("request-type");
    const detailsTextarea = document.getElementById("item-details");
    const successEl = document.getElementById("form-success");

    const nameError = document.getElementById("error-customer-name");
    const emailError = document.getElementById("error-customer-email");
    const dateError = document.getElementById("error-pickup-date");
    const typeError = document.getElementById("error-request-type");
    const detailsError = document.getElementById("error-item-details");

    successEl.textContent = "";
    let isValid = true;

    const nameVal = nameInput.value.trim();
    if (nameVal.length < 2) {
        setFieldError(nameInput, nameError, "Please enter your full name (at least 2 characters).");
        isValid = false;
    } else {
        setFieldError(nameInput, nameError, "");
    }

    const emailVal = emailInput.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(emailVal)) {
        setFieldError(emailInput, emailError, "Please enter a valid email address (for example, name@example.com).");
        isValid = false;
    } else {
        setFieldError(emailInput, emailError, "");
    }

    const dateVal = dateInput.value;
    if (!dateVal) {
        setFieldError(dateInput, dateError, "Please select a preferred pickup date.");
        isValid = false;
    } else {
        const chosenDate = new Date(`${dateVal}T00:00:00`);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (chosenDate < today) {
            setFieldError(dateInput, dateError, "Pickup date cannot be in the past.");
            isValid = false;
        } else if (chosenDate.getDay() === 1) {
            setFieldError(dateInput, dateError, "We are closed on Mondays. Please select Tuesday through Sunday.");
            isValid = false;
        } else {
            setFieldError(dateInput, dateError, "");
        }
    }

    if (!typeSelect.value) {
        setFieldError(typeSelect, typeError, "Please select a request type from the dropdown.");
        isValid = false;
    } else {
        setFieldError(typeSelect, typeError, "");
    }

    const detailsVal = detailsTextarea.value.trim();
    if (detailsVal.length < 5) {
        setFieldError(detailsTextarea, detailsError, "Please describe the items and quantities you would like to request (at least 5 characters).");
        isValid = false;
    } else {
        setFieldError(detailsTextarea, detailsError, "");
    }

    if (!isValid) {
        return;
    }

    saveCustomerToStorage(nameVal, emailVal);
    successEl.textContent = `Thank you, ${nameVal}! Your request for ${dateVal} has been validated and saved. We will confirm by email at ${emailVal}.`;
}

function initPage() {
    loadStoredData();

    const filterButtons = document.querySelectorAll(".filter-btn");
    filterButtons.forEach((btn) => {
        btn.addEventListener("click", () => filterMenuItems(btn.dataset.category));
    });

    const addButtons = document.querySelectorAll(".add-item-btn");
    addButtons.forEach((btn) => {
        btn.addEventListener("click", () => addToPreOrder(btn.dataset.id));
    });

    const clearBtn = document.getElementById("clear-box-btn");
    if (clearBtn) {
        clearBtn.addEventListener("click", clearPreOrderBox);
    }

    renderPreOrderBox();
    populateFormFromStorage();

    const formEl = document.getElementById("preorder-form");
    if (formEl) {
        formEl.addEventListener("submit", validateOrderForm);
    }
}

document.addEventListener("DOMContentLoaded", initPage);