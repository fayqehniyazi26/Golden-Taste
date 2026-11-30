(() => {
    const cartStorageKey = "goldenTasteCart";
    const cartCountElements = document.querySelectorAll("[data-cart-count]");
    const cartItemsElement = document.getElementById("cart-items");
    const cartTotalElement = document.getElementById("cart-total");
    const cartStatusElement = document.getElementById("cart-status");
    const cartSummaryElement = document.getElementById("cart-summary");
    const cartToggle = document.getElementById("cart-toggle");
    const cartClear = document.getElementById("cart-clear");
    let cart = [];
    let storageAvailable = true;

    function setCartStatus(message) {
        if (cartStatusElement) {
            cartStatusElement.textContent = message;
        }
    }

    function isValidCart(value) {
        return Array.isArray(value) && value.every((item) =>
            item &&
            typeof item.name === "string" &&
            Number.isFinite(item.price) &&
            item.price >= 0 &&
            Number.isInteger(item.quantity) &&
            item.quantity > 0
        );
    }

    try {
        const savedCart = window.localStorage.getItem(cartStorageKey);
        if (savedCart !== null) {
            const parsedCart = JSON.parse(savedCart);
            if (!isValidCart(parsedCart)) {
                throw new Error("Saved cart data has an invalid format.");
            }
            cart = parsedCart;
        }
    } catch (error) {
        storageAvailable = false;
        setCartStatus("Your saved cart could not be loaded. Changes will only last for this visit.");
        console.error("Could not load the saved cart.", error);
    }

    function saveCart() {
        if (!storageAvailable) {
            return false;
        }

        try {
            window.localStorage.setItem(cartStorageKey, JSON.stringify(cart));
            return true;
        } catch (error) {
            storageAvailable = false;
            setCartStatus("Cart storage is unavailable. Changes will only last for this visit.");
            console.error("Could not save the cart.", error);
            return false;
        }
    }

    function formatCurrency(amount) {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD"
        }).format(amount);
    }

    function renderCart() {
        const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
        cartCountElements.forEach((element) => {
            element.textContent = String(itemCount);
        });

        if (!cartItemsElement || !cartTotalElement) {
            return;
        }

        cartItemsElement.replaceChildren();
        if (cart.length === 0) {
            const emptyMessage = document.createElement("p");
            emptyMessage.textContent = "Your cart is empty.";
            cartItemsElement.append(emptyMessage);
            cartTotalElement.textContent = formatCurrency(0);
            return;
        }

        let total = 0;
        cart.forEach((item, index) => {
            const lineTotal = item.price * item.quantity;
            total += lineTotal;

            const row = document.createElement("div");
            row.className = "cart_item";

            const description = document.createElement("p");
            description.textContent = `${item.name} × ${item.quantity} — ${formatCurrency(lineTotal)}`;

            const removeButton = document.createElement("button");
            removeButton.type = "button";
            removeButton.textContent = "Remove";
            removeButton.setAttribute("aria-label", `Remove ${item.name} from cart`);
            removeButton.addEventListener("click", () => {
                cart.splice(index, 1);
                const saved = saveCart();
                setCartStatus(saved ? `${item.name} removed from your cart.` : "Cart changed, but couldn't be saved for your next visit.");
                renderCart();
            });

            row.append(description, removeButton);
            cartItemsElement.append(row);
        });

        cartTotalElement.textContent = formatCurrency(total);
    }

    renderCart();

    document.querySelectorAll(".category_btn[data-filter]").forEach((button) => {
        button.addEventListener("click", () => {
            const filter = button.dataset.filter;
            document.querySelectorAll(".category_btn[data-filter]").forEach((categoryButton) => {
                const isActive = categoryButton === button;
                categoryButton.classList.toggle("active", isActive);
                categoryButton.setAttribute("aria-pressed", String(isActive));
            });

            document.querySelectorAll(".menu_card[data-category]").forEach((card) => {
                card.hidden = filter !== "all" && card.dataset.category !== filter;
            });
        });
    });

    document.querySelectorAll(".menu_card .add_cart").forEach((button) => {
        button.addEventListener("click", () => {
            const card = button.closest(".menu_card");
            const name = card.querySelector("h3").textContent.trim();
            const price = Number(card.querySelector(".price").textContent.replace(/[^\d.]/g, ""));
            const existingItem = cart.find((item) => item.name === name);

            if (!Number.isFinite(price)) {
                setCartStatus(`Could not add ${name}: its price is invalid.`);
                console.error(`Invalid price for menu item "${name}".`);
                return;
            }

            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({ name, price, quantity: 1 });
            }

            const saved = saveCart();
            setCartStatus(saved ? `${name} added to your cart.` : "Item added, but the cart couldn't be saved for your next visit.");
            renderCart();
        });
    });

    if (cartToggle && cartSummaryElement) {
        cartToggle.addEventListener("click", () => {
            const isExpanded = cartToggle.getAttribute("aria-expanded") === "true";
            cartToggle.setAttribute("aria-expanded", String(!isExpanded));
            cartSummaryElement.hidden = isExpanded;
        });
    }

    if (cartClear) {
        cartClear.addEventListener("click", () => {
            cart = [];
            const saved = saveCart();
            setCartStatus(saved ? "Your cart has been cleared." : "Cart cleared for this visit, but the change couldn't be saved.");
            renderCart();
        });
    }

    const currentPage = window.location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll("header nav a[href]").forEach((link) => {
        const linkPage = new URL(link.href, window.location.href).pathname.split("/").pop();
        if (linkPage === currentPage) {
            link.classList.add("active");
            link.setAttribute("aria-current", "page");
        }
    });

    document.querySelectorAll("form[data-static-form]").forEach((form) => {
        form.addEventListener("submit", (event) => {
            event.preventDefault();
            const status = form.querySelector(".form_status");
            status.textContent = "This demo form isn't connected to a service, so your request hasn't been sent.";
        });
    });

    const reservationDate = document.querySelector('input[type="date"]');
    if (reservationDate) {
        const today = new Date();
        const localToday = [
            today.getFullYear(),
            String(today.getMonth() + 1).padStart(2, "0"),
            String(today.getDate()).padStart(2, "0")
        ].join("-");
        reservationDate.min = localToday;
    }
})();