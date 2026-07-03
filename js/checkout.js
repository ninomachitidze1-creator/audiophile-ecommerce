
document.addEventListener('DOMContentLoaded', () => {
    const checkoutForm = document.getElementById('checkout-form');
    if (!checkoutForm) return;

    const paymentRadios = document.querySelectorAll('input[name="payment"]');
    const emoneyFields = document.getElementById('emoney-fields');

    paymentRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            if (e.target.value === 'e-money') {
                emoneyFields.classList.remove('hidden');
            } else {
                emoneyFields.classList.add('hidden');
            }
        });
    });

    function showError(inputId, message) {
        const input = document.getElementById(inputId);
        const errorSpan = document.getElementById(`${inputId}-error`);
        if (input && errorSpan) {
            input.parentElement.classList.add('error');
            errorSpan.textContent = message;
        }
    }

    function clearErrors() {
        document.querySelectorAll('.form-group').forEach(group => group.classList.remove('error'));
        document.querySelectorAll('.error-msg').forEach(msg => msg.textContent = '');
    }

    checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        clearErrors();
        let isValid = true;

        const fieldsToValidate = ['name', 'email', 'phone', 'address', 'zip', 'city', 'country'];
        
        if (document.querySelector('input[name="payment"]:checked').value === 'e-money') {
            fieldsToValidate.push('emoney-num', 'emoney-pin');
        }

        fieldsToValidate.forEach(field => {
            const input = document.getElementById(field);
            if (!input.value.trim()) {
                showError(field, 'Field cannot be empty');
                isValid = false;
            } else if (field === 'email') {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(input.value)) {
                    showError(field, 'Wrong format');
                    isValid = false;
                }
            }
        });

        if (isValid && cart.length > 0) {
            showSuccessModal();
        } else if (cart.length === 0) {
            alert('Your cart is empty!');
        }
    });

    renderCheckoutSummary();
});

function renderCheckoutSummary() {
    const summaryItemsEl = document.getElementById('summary-items');
    if (!summaryItemsEl) return;

    let subtotal = 0;
    
    if (cart.length === 0) {
        summaryItemsEl.innerHTML = '<p>Your cart is empty.</p>';
    } else {
        summaryItemsEl.innerHTML = cart.map(item => {
            subtotal += item.price * item.quantity;
            const shortName = item.name.replace(' Headphones', '').replace(' Speaker', '').replace(' Wireless Earphones', '');
            return `
                <div class="cart-item">
                    <img src="${getProductImagePath(item.name)}" alt="${item.name}" onerror="this.src='img/hero headphone.png'">
                    <div class="cart-item-info">
                        <h4>${shortName}</h4>
                        <p>$${item.price.toLocaleString()}</p>
                    </div>
                    <div class="cart-item-static-qty">
                        <span>x${item.quantity}</span>
                    </div>
                </div>
            `;
        }).join('');
    }

    const shipping = cart.length > 0 ? 50 : 0;
    const vat = Math.round(subtotal * 0.20);
    const grandTotal = subtotal + shipping + vat;

    document.getElementById('summary-total').textContent = `$${subtotal.toLocaleString()}`;
    document.getElementById('summary-shipping').textContent = `$${shipping.toLocaleString()}`;
    document.getElementById('summary-vat').textContent = `$${vat.toLocaleString()}`;
    document.getElementById('summary-grand-total').textContent = `$${grandTotal.toLocaleString()}`;
    document.getElementById('modal-total-val').textContent = `$${grandTotal.toLocaleString()}`;
}

function showSuccessModal() {
    const modal = document.getElementById('success-modal');
    const container = document.getElementById('modal-items-container');
    
    if (cart.length > 0) {
        const item = cart[0];
        const shortName = item.name.replace(' Headphones', '').replace(' Speaker', '').replace(' Wireless Earphones', '');
        let otherItemsHtml = '';
        
        if (cart.length > 1) {
            otherItemsHtml = `<div class="modal-other-items">and ${cart.length - 1} other item(s)</div>`;
        }

        container.innerHTML = `
            <div class="cart-item">
                <img src="${getProductImagePath(item.name)}" alt="${item.name}" onerror="this.src='img/hero headphone.png'">
                <div class="cart-item-info">
                    <h4>${shortName}</h4>
                    <p>$${item.price.toLocaleString()}</p>
                </div>
                <div class="cart-item-static-qty">
                    <span>x${item.quantity}</span>
                </div>
            </div>
            ${otherItemsHtml}
        `;
    }

    modal.classList.remove('hidden');
    
    document.getElementById('back-home-btn').addEventListener('click', () => {
        cart = [];
        saveCart();
    });
}
