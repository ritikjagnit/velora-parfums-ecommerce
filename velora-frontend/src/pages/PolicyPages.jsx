import { PageTransition } from '../animations/MotionPrimitives';

function PolicyLayout({ label, title, children }) {
  return (
    <PageTransition>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 lg:py-20 space-y-6">
        <span className="text-xs tracking-[0.22em] uppercase text-burgundy font-semibold">{label}</span>
        <h1 className="font-editorial text-4xl sm:text-5xl">{title}</h1>
        <div className="bg-white rounded-3xl p-7 sm:p-10 border border-charcoal/10 space-y-5 text-sm text-charcoal-muted leading-relaxed">
          {children}
        </div>
      </div>
    </PageTransition>
  );
}

export function PrivacyPolicyPage() {
  return (
    <PolicyLayout label="Privacy First" title="Privacy Policy">
      <p>
        VELORA collects only the personal information strictly necessary to create your private account, process your orders, and coordinate courier delivery (such as name, email, phone number, and shipping address).
      </p>
      <p>
        We never sell or rent customer data. Payment processing is handled securely through Razorpay or Cash on Delivery; VELORA does not store credit/debit card numbers or CVV details.
      </p>
      <p>
        Your order history is private and accessible only through your authenticated account. Public APIs never expose customer details.
      </p>
    </PolicyLayout>
  );
}

export function TermsPage() {
  return (
    <PolicyLayout label="Legal" title="Terms & Conditions">
      <p>
        By accessing VELORA Parfums, you agree to provide accurate delivery and contact information for order fulfillment.
      </p>
      <p>
        All prices are listed in Indian Rupees (INR) inclusive of applicable taxes. Orders are subject to stock availability and server-side payment verification.
      </p>
      <p>
        We reserve the right to cancel orders in the event of suspected fraud, pricing errors, or unserviceable delivery locations.
      </p>
    </PolicyLayout>
  );
}

export function ShippingReturnsPage() {
  return (
    <PolicyLayout label="Atelier Fulfillment" title="Shipping & Returns">
      <p>
        <strong>Gift-Ready Packaging:</strong> Every order is dispatched in cushioned keepsake boxes with a complimentary 2ml tester vial on full-bottle purchases.
      </p>
      <p>
        <strong>Shipping Charges:</strong> Orders of ₹499 or above qualify for free express shipping across India. Orders below ₹499 carry a flat ₹49 shipping fee.
      </p>
      <p>
        <strong>Returns & Refunds:</strong> Sealed, unopened bottles may be returned within 7 days of delivery after testing your complimentary 2ml sample vial.
      </p>
    </PolicyLayout>
  );
}
