# ShoeStore — NoSQL Web Application

Course: Advanced Databases (NoSQL)  
Students: Nurhan Turganbek, Abyz Satbek  
Group: SE-2435  



## Project Description
ShoeStore is a full-stack web application built with MongoDB, Node.js, Express, and pure HTML/CSS/JavaScript.  
It simulates an online shoe store where users can browse products and place orders, while administrators manage inventory and view sales statistics.



## Technologies
- MongoDB
- Node.js + Express  
- JWT Authentication  
- HTML, CSS, JavaScript  



## Main Features
- User registration and login  
- Product catalog with search and filters  
- Orders and order history  
- Admin panel with product management and analytics  
- MongoDB aggregation for sales statistics  



## Pages
- login.html
- register.html
- shoes.html
- shoe.html
- orders.html
- admin.html



## How to run
```bash
cd server
npm install
npm run dev 
```
- Open index.html using Live Server.

Database
The system uses three main MongoDB collections:

Users

Shoes

Orders

Security
Passwords are hashed using bcrypt and authentication is implemented with JWT.

Contribution:

Nurkhan Turganbek — Backend, MongoDB, API, security

Abyz Satbek — Frontend and UI
