require('dotenv').config();
module.exports = {
  whatsapp: { token: process.env.WHATSAPP_TOKEN, phoneNumberId: process.env.PHONE_NUMBER_ID, verifyToken: process.env.VERIFY_TOKEN || 'nite_bot_verify', apiVersion: 'v18.0', baseUrl: 'https://graph.facebook.com' },
  institute: { name: process.env.INSTITUTE_NAME || 'NITE Computer Education', address: process.env.INSTITUTE_ADDRESS || '11E/18 DABAULI, Kanpur', phone: process.env.INSTITUTE_PHONE || '919305331732', email: process.env.INSTITUTE_EMAIL || 'info@niteeducation.com', hours: 'Mon-Sat: 8AM-8PM | Sun: 9AM-2PM', director: 'Mr. Nitesh Kumar', established: '2016', studentsTrained: '500+', successRate: '98%' },
  port: process.env.PORT || 3000
};