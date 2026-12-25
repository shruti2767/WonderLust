const express = require("express");
const app = express();
const path = require("path");
const mongoose = require("mongoose");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const {listingSchema}= require("./schema.js");

const Listing = require("./models/listing.js");
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";
const Review = require("./models/reviews.js");
const { Reviews } = require("@mui/icons-material");

// ================= DATABASE CONNECTION =================

mongoose.connect(MONGO_URL)
    .then(() => console.log("Connected to DB"))
    .catch(err => console.log(err));


// ================= VIEW ENGINE SETUP =================

app.engine("ejs", ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));


// ================= MIDDLEWARE =================

app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));


// ======================================================
// ======================= ROUTES =======================
// ======================================================


// ---------- ROOT ROUTE ----------
app.get("/", (req, res) => {
    res.send("Hi! I am on root");
});


// ---------- INDEX ROUTE (Show all listings) ----------
app.get("/listings", wrapAsync(async (req, res) => {
    const allListings = await Listing.find({});
    res.render("listings/index", { allListings });
}));


// ---------- NEW ROUTE (Form to create new listing) ----------
app.get("/listings/new", wrapAsync(async (req, res) => {
    res.render("listings/new");
}));


// ---------- SHOW ROUTE (Show single listing) ----------
app.get("/listings/:id", wrapAsync(async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);

    if (!listing) {
        throw new ExpressError(404, "Listing not found");
    }

    res.render("listings/show", { listing });
}));

const validateListing = (req, res, next) => {
   const { error } = listingSchema.validate(req.body);

   if (error) {
        let errMsg = error.details.map((el) => el.msg).join(",");
      throw new ExpressError(400, errMsg);
   }
else{
       next();
}
};
// ---------- CREATE ROUTE (Add new listing) ----------
app.post("/listings", validateListing ,wrapAsync(async (req, res) => {

//     const {error} = listingSchema.validate(req.body);
// console.log(result);
//     if(result.error){
//         throw new ExpressError(400, result.error.details[0].message);
//     }

    const newListing = new Listing(req.body.listing);
    await newListing.save();

    res.redirect("/listings");
}));


// ---------- EDIT ROUTE (Form to edit listing) ----------
app.get("/listings/:id/edit", wrapAsync(async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);

    if (!listing) {
        throw new ExpressError(404, "Listing not found");
    }

    res.render("listings/edit", { listing });
}));


// ---------- UPDATE ROUTE (Update listing) ----------
app.put("/listings/:id",validateListing , wrapAsync(async (req, res) => {
    const { id } = req.params;

    const updatedListing = await Listing.findByIdAndUpdate(
        id,
        req.body.listing,
        { new: true, runValidators: true }
    );

    // if (!updatedListing) {
    //     throw new ExpressError(404, "Listing not found");
    // }

    res.redirect(`/listings/${id}`);
}));


// ---------- DELETE ROUTE (Delete listing) ----------
app.delete("/listings/:id", wrapAsync(async (req, res) => {
    const { id } = req.params;

    const deletedListing = await Listing.findByIdAndDelete(id);

    if (!deletedListing) {
        throw new ExpressError(404, "Listing not found");
    }

    res.redirect("/listings");
}));


// reviews
// post

app.post("/listings/:id/reviews", async (req, res) => {
  let listing = await Listing.findById(req.params.id);

  let newReview = new Review(req.body.review);  // singular model

  listing.reviews.push(newReview);  // correct variable

  await newReview.save();
  await listing.save();
res.redirect(`/listings/${listing._id}`)
});



// ======================================================
// ================== 404 ROUTE =========================
// ======================================================

app.use((req, res, next) => {
    next(new ExpressError(404, "Page not found"));
});

// ======================================================
// ================= ERROR HANDLER ======================
// ======================================================

// app.use((err, req, res, next) => {
//     let { statusCode = 500, message = "Something went wrong" } = err;
//     // res.status(statusCode).send(message);
// res.status(statusCode).render("error", { message });
// });

app.use((err, req, res, next) => {
    let { statusCode = 500, message = "Something went wrong" } = err;

    res.status(statusCode).render("error.ejs", { message });
});


// ================= SERVER START =================

app.listen(8080, () => {
    console.log("Server listening on port 8080");
});