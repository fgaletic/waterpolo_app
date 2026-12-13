import express from 'express';
import Product from '../models/product.js'; // Ensure the correct path to your Product model
import Stripe from 'stripe';

if (!process.env.STRIPE_SECRET_KEY) {
  console.warn('STRIPE_SECRET_KEY is not set: checkout will fail until it is configured');
}
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? '');

const router = express.Router();

router.post('/create-checkout-session', async (req, res) => {
  const { products } = req.body;

  try {
    const productIds = products.map((p) => p.id);
    const fetchedProducts = await Product.find({ _id: { $in: productIds } });

    const lineItems = fetchedProducts.map((product) => {
      const cartItem = products.find((p) => p.id === product._id.toString());
      const quantity = cartItem.quantity;
      const size = cartItem.size;

      return {
        price_data: {
          currency: 'eur',
          product_data: {
            name: `${product.name} (${size})`,
            description: product.description,
          },
          unit_amount: product.price, // Price in cents
        },
        quantity,
      };
    });

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      success_url: '/success',
      cancel_url: '/cancel',
    });

    res.json({ sessionId: session.id });
  } catch (error) {
    console.error('Error creating Stripe checkout session:', error);
    res.status(500).send({ error: error.message });
  }
});

export default router;