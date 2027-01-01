const authMiddleware = require("./middleware/auth");
const adminMiddleware = require("./middleware/adminMiddleware");
const express = require("express");
const cors = require("cors");
require("dotenv").config();
const multer = require("multer");
const path = require("path");
const nodemailer = require("nodemailer");

const connectDB = require("./config/db");
const User = require("./models/User");
const Product = require("./models/Product");
const Order = require("./models/Order");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();

// Email Configuration

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Profile Image Upload Setup

const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, path.join(__dirname, "uploads"));
  },

  filename: function(req, file, cb) {
    const uniqueName = Date.now() + path.extname(file.originalname);
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: function(req, file, cb) {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed!"));
    }
  }
});

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/", (req, res) => {
  res.send("FarmDirect API is running!");
});



app.get("/admin/stats", authMiddleware, adminMiddleware, async function(req, res) {
  try {
    const totalUsers = await User.countDocuments({
      role: { $in: ["farmer", "customer"] }
    });
    const totalFarmers = await User.countDocuments({ role: "farmer" });
    const totalCustomers = await User.countDocuments({ role: "customer" });
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();

    res.status(200).json({
      totalUsers: totalUsers,
      totalFarmers: totalFarmers,
      totalCustomers: totalCustomers,
      totalProducts: totalProducts,
      totalOrders: totalOrders
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch admin statistics",
      error: error.message
    });
  }
});


app.get("/admin/users", authMiddleware, adminMiddleware, async function(req, res) {
  try {
    const users = await User.find(
      { role: { $in: ["farmer", "customer"] } }
    ).select("-password -resetOTPHash -resetOTPExpiry");

    res.status(200).json({
      message: "Users fetched successfully",
      users: users
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch users",
      error: error.message
    });
  }
});


// Admin Manage Products API
app.get("/admin/products", authMiddleware, adminMiddleware, async function(req, res) {
  try {
    const products = await Product.find().populate("farmer", "name email");

    res.status(200).json({
      message: "Products fetched successfully",
      products: products
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch products",
      error: error.message
    });
  }
});


// Admin - Get All Orders
app.get("/admin/orders", authMiddleware, adminMiddleware, async function(req, res) {
  try {
    const orders = await Order.find().populate("customer", "name email");

    res.status(200).json({
      message: "Orders fetched successfully",
      orders: orders
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch orders",
      error: error.message
    });
  }
});


// Admin Delete Product API
app.delete("/admin/products/:id", authMiddleware, adminMiddleware, async function(req, res) {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    res.status(200).json({
      message: "Product deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to delete product",
      error: error.message
    });
  }
});


// Admin Activate/Deactivate User API
app.put("/admin/users/:id/status", authMiddleware, adminMiddleware, async function(req, res) {
  try {
    const user = await User.findById(req.params.id);

    if (!user || user.role === "admin") {
      return res.status(404).json({
        message: "User not found"
      });
    }

    user.isActive = !user.isActive;

    await user.save();

    res.status(200).json({
      message: "User status updated successfully",
      isActive: user.isActive
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to update user status",
      error: error.message
    });
  }
});


app.post("/register",async function(req, res){
  try{
   const name = req.body.name;
   const email = req.body.email;
   const password = req.body.password;
   const role = req.body.role;
  
   if (!name || !email || !password || !role){
    return res.status(400).json({message: "please fill all fields"

    });
   }

   if (role !=="farmer" && role !=="customer"){
    return res.status(400).json({
      message: "Role must be farmer or customer"
    });
   }

   const existingUser = await User.findOne({email: email});

   if(existingUser){
    return res.status(400).json({
      message: "Email already registered"
    });
   }

   const hashedPassword = await bcrypt.hash(password,10);

   const newUser = new User({
    name: name,
    email: email,
    password: hashedPassword,
    role: role
   });

   await newUser.save();

   res.status(201).json({
    message: "user registered successfully"
   });

}  catch(error){
   res.status(500).json({
    message: "Registration failed",
    error: error.message
   });
}
})



app.post("/login", async function(req, res){
  try {
    const email = req.body.email;
    const password = req.body.password;

    if(!email || !password){
      return res.status(400).json({
        message: "please enter email and password"
      });
    }

    const user = await User.findOne({email: email});

    if(!user){
      return res.status(400).json({
        message: "Invalid email or password"
      });
    }

    const isMatch = await bcrypt.compare(password,user.password);

    if (!isMatch){
      return res.status(400).json({
        message: "Invalid email or password"
      });
    }


   const token = jwt.sign(
    {
      id: user._id,
      role: user.role
    },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
   );

    res.status(200).json({
      message: "login successful",
      token: token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({
      message: "login failed",
      error: error.message
    })
  }
})

app.get("/profile", authMiddleware, async function(req, res) {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.status(200).json({
      message: "Profile fetched successfully",
      user: user
    });

  } catch (error) {
    res.status(500).json({ 
      message: "Failed to fatch profile",
      error: error.message
    });
  }
});

app.post("/profile/upload-image", authMiddleware, upload.single("profileImage"), async function(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please select an image"
      });
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    const imageUrl = `http://localhost:5000/uploads/${req.file.filename}`;

    user.profileImage = imageUrl;

    await user.save();

    res.status(200).json({
      message: "Profile image uploaded successfully",
      profileImage: imageUrl
    });

  } catch (error) {
    res.status(500).json({
      message: "Profile image upload failed",
      error: error.message
    });
  }
});



app.post("/products/upload-images", authMiddleware, upload.array("images", 5), async function(req, res) {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        message: "Please select product images"
      });
    }

    const imageUrls = req.files.map(function(file) {
      return `http://localhost:5000/uploads/${file.filename}`;
    });

    res.status(200).json({
      message: "Product images uploaded successfully",
      images: imageUrls
    });

  } catch (error) {
    res.status(500).json({
      message: "Product image upload failed",
      error: error.message
    });
  }
});



app.put("/profile", authMiddleware, async function(req, res) {
  try {
    console.log("PUT PROFILE ROUTE HIT");
    const name = req.body.name;
    const phone = req.body.phone;
    const address = req.body.address;
    const profileImage = req.body.profileImage;

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    if (name !== undefined) {
      if (name.trim().length < 3 || name.trim().length > 30) {
        return res.status(400).json({
          message: "Name must be batween 3 and 30 characters"
        });
      }
      user.name = name.trim();
    }
    if (phone !== undefined) {
      user.phone = phone;
    }

    if (address !== undefined) {
      user.address = address;
    }

    if (profileImage !== undefined) {
      user.profileImage = profileImage;
    }

    await user.save();

    res.status(200).json({
      message: "Profile updated successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        address: user.address,
        profileImage: user.profileImage
      }
    });

  } catch (error) {
    res.status(500).json({
      message: "Profile update failed",
      error: error.message
    });
  }
})

app.put("/change-password", authMiddleware, async function(req, res) {
  try {
    const currentPassword = req.body.currentPassword;
    const newPassword = req.body.newPassword;

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    const isMatch = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isMatch) {
      return res.status(400).json({
        message: "Current password is incorrect"
      });
    }

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({
        message: "New password must be at least 6 characters"
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    user.password = hashedPassword;

    await user.save();

    res.status(200).json({
      message: "Password changed successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: "Password change failed",
      error: error.message
    });
  }
});


app.post("/forgot-password", async function(req, res) {
  try {
    const email = req.body.email;

    const user = await User.findOne({
      email: email.toLowerCase().trim()
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    const otp = generateOTP();

    const hashedOTP = await bcrypt.hash(otp, 10);

    user.resetOTPHash = hashedOTP;
    user.resetOTPExpiry = Date.now() + 5 * 60 * 1000;

    await user.save();

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: "FarmDirect Password Reset OTP",
      text: `Your password reset OTP is ${otp}. It is valid for 5 minutes.`
    });

    res.status(200).json({
      message: "OTP sent successfully to your email"
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to send OTP",
      error: error.message
    });
  }
});



app.post("/reset-password", async function(req, res) {
  try {
    const email = req.body.email;
    const otp = req.body.otp;
    const newPassword = req.body.newPassword;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({
        message: "Please provide email, OTP and new password"
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters"
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim()
    });

    if (!user || !user.resetOTPHash || !user.resetOTPExpiry) {
      return res.status(400).json({
        message: "Invalid or expired OTP"
      });
    }

    if (user.resetOTPExpiry < Date.now()) {
      user.resetOTPHash = "";
      user.resetOTPExpiry = null;
      await user.save();

      return res.status(400).json({
        message: "OTP has expired. Please request a new OTP."
      });
    }

    const isOTPValid = await bcrypt.compare(
      otp.toString(),
      user.resetOTPHash
    );

    if (!isOTPValid) {
      return res.status(400).json({
        message: "Incorrect OTP"
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    user.password = hashedPassword;
    user.resetOTPHash = "";
    user.resetOTPExpiry = null;

    await user.save();

    res.status(200).json({
      message: "Password reset successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: "Password reset failed",
      error: error.message
    });
  }
});



app.post("/products", authMiddleware, async function(req, res){
  try{

    if (req.user.role !== "farmer") {
      return res.status(403).json({
        message: "Only farmers can add products"
      });
    }


    const name = req.body.name;
    const description = req.body.description;
    const price = req.body.price;
    const quantity = req.body.quantity;
    const category = req.body.category;
    const images = req.body.images || [];
    const farmerId = req.user.id;

    if ( !name || !description || !price || !quantity || 
      !category || !farmerId ) {
        return res.status(400).json({
          message: "please fill all fields"
        })
      }

      if (typeof price !== "number" || typeof quantity !== "number" || price <=0 || quantity <=0 

      ){
        return res.status(400).json({
          message: "Price and quantity must be posititve numbers"
        })
      }

      const farmer = await User.findOne({
        _id: farmerId,
        role: "farmer"
      });

      if (!farmer) {
        return res.status(400).json({
          message: "Farmer not found"
        })
      }

      const newProduct = new Product ({
        name: name,
        description: description,
        price: price,
        quantity: quantity,
        category: category,
        images: images,
        farmer: farmer._id
      })

      await newProduct.save();

      res.status(201).json({
        message:"Product added successfully",
        product: newProduct
      })
  } catch (error){
    res.status(500).json({
      message:"Failed to add product",
      error: error.message
    });
  }
})



app.get("/products",async function(req, res){
  try {
    const products = await Product.find().populate("farmer", "name email");
    res.status(200).json({
      message: "Product fetched successfully",
      products: products
    });

  } catch (error) {
    res.status(500).json({ 
      message: "Failed to fetch products",
      error: error.message
    });
  }
});



app.get("/my-products",authMiddleware, async function(req, res){
  try {
    if (req.user.role !== "farmer") {
      return res.status(403).json({
        message: "only farmers can access this dashboard"
      })
    }

    const products = await Product.find({
      farmer: req.user.id
    })
    res.status(200).json({
       message: "Farmer products fetched successfully",
      products: products
    })

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch farmer products",
      error: error.message
    })
  }
})


app.get("/farmer-stats", authMiddleware, async function(req, res){
  try {
    if (req.user.role !== "farmer") {
      return res.status(403).json({
        message: "only farmer can access dashboard statistic"
      })
    }

    const products = await Product.find({
      farmer: req.user.id
    })

    const totalProducts = products.length;
    const totalQuantity = products.reduce(function(total, product) {
      return total + product.quantity;
    }, 0);

    res.status(200).json({
      message: "Farmer statistics fetched successfully",
      totalProducts: totalProducts,
      totalQuantity: totalQuantity
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch farmer statistics",
      error: error.message
    })
  }
})




app.get("/products/:id", async function(req, res){
  try {
    const productId = req.params.id;
    const product = await Product.findById(productId).populate("farmer", "name email");

    if (!product){
      return res.status(404).json({
        message: "Product not found"
      });
    }

    res.status(200).json({
      message: "Product fetched successfully",
      product: product
    })
  } catch (error){
    res.status(500).json({
      message: "Failed to fetch product",
      error: error.message
    });
  }
});


app.put("/products/:id", authMiddleware, async function (req, res){
  try {
    const productId = req.params.id;
    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    if (product.farmer.toString() !==req.user.id) {
      return res.status(403).json({
        message: "You are not allowed to update this product"
      });
    }



    const updatedProduct = await Product.findByIdAndUpdate(
      productId, {
        name: req.body.name,
        description: req.body.description,
        price: req.body.price,
        quantity: req.body.quantity,
        category: req.body.category
      },
      { new: true, runValidators: true }
    );

    if (!updatedProduct) {
      return res.status(404).json({
        message: "Product not found"
      })
    }

    res.status(200).json({
      message: "Product updated successfully",
      product: updatedProduct
    })

  } catch (error) {
    res.status(500).json({
      message: "Failed to update product",
      error: error.message
    })
  }
})


app.delete("/products/:id", authMiddleware, async function(req, res){
  try {
    const productId = req.params.id;
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    if (product.farmer.toString() !==req.user.id) {
      return res.status(403).json({
        message: "You are not allowed to delete this product"
      });
    }


    const deleteProduct = await Product.findByIdAndDelete(productId);
    
    if (!deleteProduct){
      return res.status(400).json({
        message: "Product not found"
      });
    }

    res.status(200).json({
      message: "Product deleted successfully",
      product: deleteProduct
    })
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete product",
      error: error.message
    })
  }
})


app.post("/orders", authMiddleware, async function (req, res){
  try {
    if (req.user.role !== "customer"){
      return res.status(403).json({
        message: "only customer can place orders"
      });
    }

    const productId = req.body.productId;
    const quantity = req.body.quantity;


    if (!productId || quantity == null) {
      return res.status(400).json({
        message: "Please provide product ID and quantity"
      });
    }

    if (
      typeof quantity !== "number" || 
      quantity <= 0
    ) {
      return res.status(400).json({ 
        message: "Quantity must be a positive number"
      });
    }


    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    if (product.quantity < quantity) {
      return res.status(404).json({
        message: "Not enough stock available",
        availableQuantity: product.quantity
      });
    }

    const totalPrice = product.price * quantity;
    // Get customer ID from JWT token
    const customerId = req.user.id;

    // Get farmer ID from product
    const farmerId = product.farmer;

    product.quantity = product.quantity - quantity;
    await product.save();

    const newOrder = new Order({
      customer: customerId,
      product: productId,
      farmer: farmerId,
      quantity: quantity,
      totalPrice: totalPrice
    })
    await newOrder.save();

    res.status(201).json({
      message: "Order placed successfully",
      order: newOrder,
      remainingStock:product.quantity
    })


  } catch (error) {
      res.status(500).json({
        message: "Failed to place order",
        error: error.message
      });
  }
})



app.get("/my-orders", authMiddleware, async function (req, res) {
  try {
    let orders;

    if (req.user.role === "customer") {
      orders = await Order.find({
        customer: req.user.id
      })
      .populate("product", "name price category")
      .populate("farmer", "name email");
    }
    else if (req.user.role === "farmer") {
      orders = await Order.find({
        farmer: req.user.id
      })
      .populate("product", "name price category")
      .populate("customer", "name email");
    }
    else {
      return res.status(403).json({
        message: "Access denied"        
      });
    }

    res.status(200).json({
      message: "Orders fetched successfully",
      orders: orders
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch orders",
      error: error.message
    });
  }
})


app.get("/customer-stats", authMiddleware, async function (req, res) {
  try {
    if (req.user.role !== "customer"){
      return res.status(403).json({
        message: "Only customers can access customer dashboard"
      });
    }

    const orders = await Order.find({
      customer: req.user.id
    });

    const totalOrders = orders.length;

    const pendingOrders = orders.filter(function (order) {
      return order.status === "pending";
    }).length;

    const acceptedOrders = orders.filter(function (order) {
      return order.status === "accepted";
    }).length;

    const rejectedOrders = orders.filter(function (order) {
      return order.status === "rejected";
    }).length;

    const cancelledOrders = orders.filter(function (order) {
      return order.status === "cancelled";
    }).length;

    const totalSpending = orders.reduce(function (total,order) {
      if (order.status === "pending" || order.status === "accepted") {
        return total + order.totalPrice;
      }
      return total;
    }, 0);

    res.status(200).json({
      message: "Customer statistics fetched successfully",
      totalOrders: totalOrders,
       pendingOrders: pendingOrders,
       acceptedOrders: acceptedOrders,
       rejectedOrders: rejectedOrders,
       cancelledOrders: cancelledOrders,
       totalSpending: totalSpending
    })

  } catch (error) {
    res.status(500).json ({
      message: "Failed to fetch customer statistics",
      error: error.message
    });
  }
});


app.put("/orders/:id/status", authMiddleware, async function (req, res) {
  try {
    if (req.user.role !== "farmer") {
      return res.status(403).json({
        message: "Only farmer can update order status"
      });
    }

    const orderId = req.params.id;
    const status = req.body.status;

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        message: "Order not found"
      });
    }

    if (order.farmer.toString() !== req.user.id) {
      return res.status(403).json({
        message: "You are not allowed to update this order"
      });
    }

    const allowedStatus = {
      pending: ["accepted", "rejected"],
      accepted: ["processing"],
      processing: ["shipped"]
    };

    if (
      !allowedStatus[order.status] ||
      !allowedStatus[order.status].includes(status)
    ) {
      return res.status(400).json({
        message: "Invalid order status update"
      });
    }

    if (status === "rejected") {
      const product = await Product.findById(order.product);

      if (product) {
        product.quantity = product.quantity + order.quantity;
        await product.save();
      }
    }

    order.status = status;
    await order.save();

    res.status(200).json({
      message: "Order status updated successfully",
      order: order
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to update order status",
      error: error.message
    });
  }
});


app.put("/orders/:id/complete", authMiddleware, async function (req, res) {
  try {
    if (req.user.role !== "customer") {
      return res.status(403).json({
        message: "Only customers can complete orders"
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        message: "Order not found"
      });
    }

    if (order.customer.toString() !== req.user.id) {
      return res.status(403).json({
        message: "You are not allowed to complete this order"
      });
    }

    if (order.status !== "shipped") {
      return res.status(400).json({
        message: "Only shipped orders can be completed"
      });
    }

    order.status = "completed";
    await order.save();

    res.status(200).json({
      message: "Order marked as completed successfully",
      order: order
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to complete order",
      error: error.message
    });
  }
});




app.put("/orders/:id/cancellation-request", authMiddleware, async function (req, res) {
  try {
    if (req.user.role !== "customer") {
      return res.status(403).json({
        message: "Only customer can request cancellation"
      });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({
        message: "Order not found"
      })
    }

    if (order.customer.toString() !== req.user.id) {
      return res.status(403).json({
        message: "You are not allowed to request cancellation"
      });
    }

    if (order.status !== "accepted") {
      return res.status(400).json({
        message: "Only accepted orders can request cancellation"
      });
    }

    if (order.cancellationRequestStatus === "pending") {
      return res.status(400).json({
        message: "Cancellation request is already pending"
      });
    }

    const reason = req.body.reason;

    if (!reason || !reason.trim()) {
      return res.status(400).json({
        message: "Cancellation reason is required"
      });
    }

    order.cancellationReason = reason;
    order.cancellationRequested = true;
    order.cancellationRequestStatus = "pending";

    await order.save();

    res.status(200).json({
      message: "Cancellation request sent successfully",
      order: order
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to sent cancellation request",
      error: error.message
    });
  }
});



app.put("/orders/:id/cancellation-decision", authMiddleware, async function (req, res) {
  try {
    if (req.user.role !== "farmer") {
      return res.status(403).json({
        message: "Only farmers can handle cancellation requests"
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        message: "Order not found"
      });
    }

    if (order.farmer.toString() !== req.user.id) {
      return res.status(403).json({
        message: "You are not allowed to handle this request"
      });
    }

    if (order.cancellationRequestStatus !== "pending") {
      return res.status(400).json({
        message: "No pending cancellation request"
      });
    }

    const decision = req.body.decision;

    if (decision === "approved") {
      const product = await Product.findById(order.product);

      if (product) {
        product.quantity = product.quantity + order.quantity;
        await product.save();
      }

      order.status = "cancelled";
      order.cancellationRequestStatus = "approved";

    } else if (decision === "rejected") {
      order.cancellationRequestStatus = "rejected";

    } else {
      return res.status(400).json({
        message: "Invalid cancellation decision"
      });
    }

    await order.save();

    res.status(200).json({
      message: "Cancellation decision saved successfully",
      order: order
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to update cancellation decision",
      error: error.message
    });
  }
});




const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
