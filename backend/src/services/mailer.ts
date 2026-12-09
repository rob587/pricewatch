import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: Number(process.env.MAIL_PORT),
  secure: false, // 587 usa STARTTLS
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
});

export const sendPriceAlert = async (
  to: string,
  productName: string,
  price: number,
  targetPrice: number,
  url: string,
): Promise<void> => {
  await transporter.sendMail({
    from: `"PriceWatch" <${process.env.MAIL_USER}>`,
    to,
    subject: `🎉 Prezzo sceso: ${productName}`,
    html: `
      <h2>Il prezzo è sceso!</h2>
      <p><strong>${productName}</strong> ora costa <strong>${price.toFixed(2)} €</strong>,
      sotto la tua soglia di ${targetPrice.toFixed(2)} €.</p>
      <p><a href="${url}">Vai all'offerta →</a></p>
    `,
  });
};
