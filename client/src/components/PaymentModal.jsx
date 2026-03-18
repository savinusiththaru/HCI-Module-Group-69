import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CreditCard, ShieldCheck, ShoppingCart, Check, Receipt } from 'lucide-react';
import toast from 'react-hot-toast';

const PaymentModal = ({ isOpen, onClose, onSuccess, furnitureItems = [] }) => {
    const [cardData, setCardData] = useState({
        number: '4242 4242 4242 4242',
        expiry: '12/26',
        cvc: '123'
    });

    if (!isOpen) return null;

    const total = furnitureItems.reduce((acc, item) => acc + (item.price || 0), 0);
    const tax = total * 0.08;
    const grandTotal = total + tax;

    const validate = () => {
        const num = cardData.number.replace(/\s/g, '');
        if (num.length < 16 || isNaN(num)) {
            toast.error('Invalid Card Number surface (must be 16 digits)');
            return false;
        }
        if (!cardData.expiry.includes('/') || cardData.expiry.length < 5) {
            toast.error('Invalid Expiry Date (MM/YY)');
            return false;
        }
        if (cardData.cvc.length < 3 || isNaN(cardData.cvc)) {
            toast.error('Invalid CVC');
            return false;
        }
        return true;
    };

    const handleConfirm = async () => {
        if (!validate()) return;

        const btn = document.getElementById('payment-confirm-btn');
        if (btn) {
            btn.innerText = 'Processing Order...';
            btn.disabled = true;
        }

        try {
            const user = JSON.parse(localStorage.getItem('user'));
            if (user && user.token) {
                const orderData = {
                    items: furnitureItems.map(item => ({
                        name: item.name,
                        price: item.price,
                        furnitureId: item.furnitureId || item.id
                    })),
                    total: grandTotal
                };
                const designService = (await import('../services/designService')).default;
                await designService.createOrder(orderData, user.token);
            }

            setTimeout(() => {
                onSuccess?.();
                window.alert('SUCCESS: Your furniture order has been placed!');
            }, 1000);
        } catch (err) {
            console.error('Order creation failed:', err);
            window.alert('Payment succeeded, but order tracking failed. Please contact support.');
            onSuccess?.(); 
        }
    };

    return (
        <AnimatePresence>
            <div className="modal-overlay" onClick={onClose} style={{ zIndex: 2000 }}>
                <motion.div
                    className="modal-content"
                    onClick={e => e.stopPropagation()}
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    style={{ maxWidth: '700px', padding: '0', overflow: 'hidden' }}
                >
                    <div style={{ padding: '1.5rem 2rem', background: 'var(--accent)', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <ShoppingCart size={24} />
                            <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Complete Your Purchase</h2>
                        </div>
                        <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}>
                            <X size={24} />
                        </button>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', minHeight: '400px' }}>
                        {/* Order Summary Side */}
                        <div style={{ padding: '2rem', borderRight: '1px solid var(--border)', background: 'var(--bg-tertiary)' }}>
                            <h3 style={{ fontSize: '0.875rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Receipt size={16} /> Order Summary
                            </h3>

                            <div style={{ maxHeight: '250px', overflowY: 'auto', marginBottom: '1.5rem', paddingRight: '0.5rem' }}>
                                {furnitureItems.map((item, idx) => (
                                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', fontSize: '0.875rem' }}>
                                        <span style={{ color: 'var(--text-primary)' }}>{item.name}</span>
                                        <span style={{ fontWeight: 600 }}>${item.price}</span>
                                    </div>
                                ))}
                            </div>

                            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                    <span>Subtotal</span>
                                    <span>${total.toFixed(2)}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                    <span>Tax (8%)</span>
                                    <span>${tax.toFixed(2)}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.125rem', fontWeight: 800, color: 'var(--accent)', marginTop: '0.5rem' }}>
                                    <span>Total Due</span>
                                    <span>${grandTotal.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>

                        {/* Payment form Side */}
                        <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column' }}>
                            <div style={{ marginBottom: '2rem' }}>
                                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
                                    Card Details
                                </label>
                                <div style={{ position: 'relative', marginBottom: '1rem' }}>
                                    <input
                                        placeholder="Card Number"
                                        value={cardData.number}
                                        onChange={(e) => setCardData({...cardData, number: e.target.value})}
                                        style={{ width: '100%', padding: '0.75rem', paddingLeft: '2.5rem', borderRadius: '0.5rem', border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
                                    />
                                    <CreditCard size={18} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                    <input 
                                        placeholder="MM/YY" 
                                        value={cardData.expiry}
                                        onChange={(e) => setCardData({...cardData, expiry: e.target.value})}
                                        style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-primary)' }} 
                                    />
                                    <input 
                                        placeholder="CVC" 
                                        value={cardData.cvc}
                                        onChange={(e) => setCardData({...cardData, cvc: e.target.value})}
                                        style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-primary)' }} 
                                    />
                                </div>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                    <ShieldCheck size={16} color="#10b981" /> <span>Secure SSL Encrypted Payment</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                    <Check size={16} color="#10b981" /> <span>HCI Coursework Verification Mode</span>
                                </div>
                            </div>

                            <button
                                id="payment-confirm-btn"
                                className="btn-primary"
                                onClick={handleConfirm}
                                style={{ marginTop: 'auto' }}
                            >
                                Place Order (${grandTotal.toFixed(2)})
                            </button>
                        </div>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default PaymentModal;
