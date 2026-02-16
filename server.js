const express = require("express")
const Stripe = require("stripe")
const cors = require("cors")
require("dotenv").config()

const app = express()
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

app.use(cors())
app.use(express.json())

// ================= CREATE CHECKOUT SESSION =================
app.post("/create-checkout-session", async (req, res) => {
  try {
    const { name, date, address, phone, email } = req.body

    if (!email) {
      return res.status(400).json({ error: "Email is required" })
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      customer_email: email,

      metadata: {
        name,
        date,
        address,
        phone,
      },

      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: "Dharmaverse Citizen Tier",
            },
            unit_amount: 9900,
          },
          quantity: 1,
        },
      ],

      success_url: `${process.env.CLIENT_URL}/success`,
      cancel_url: `${process.env.CLIENT_URL}/citizenship`,
    })

    res.json({ url: session.url })

  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Something went wrong" })
  }
})


// ================= START SERVER =================
app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`)
})
