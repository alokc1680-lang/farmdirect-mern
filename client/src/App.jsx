import { useState, useEffect } from "react";
import { Routes, Route, Link, useNavigate, useParams } from "react-router-dom";

function Home() {
  return (
    <div>
      <h1>Welcome to FarmDirect</h1>
      <p>Fresh Product Directly from Farmers to Customers</p>
    </div>
  )
}

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  
async function handleLogin(e) {
  e.preventDefault();

  try {
    const response = await fetch("http://localhost:5000/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email: email,
        password: password
      })
    });

    const data = await response.json();

    if (response.ok) {
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      alert("Login successful!");
      console.log(data.user);

      if (data.user.role === "farmer") {
        navigate("/farmer-dashboard");
      } else if (data.user.role === "customer") {
        navigate("/customer-dashboard");
      } else if (data.user.role === "admin") {
        navigate("/admin-dashboard");
      }


    } else {
      alert(data.message);
    }
  } catch (error) {
    console.log("Login Error:", error);
    alert("Something went wrong!");
  }
}



async function handleForgotPassword() {
  if (!email) {
    alert("Please enter your registered email!");
    return;
  }

  try {
    const response = await fetch(
      "http://localhost:5000/forgot-password",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: email
        })
      }
    );

    const data = await response.json();

    if (response.ok) {
      alert("OTP sent successfully! Please check your email.");
      setShowForgotPassword(true);
    } else {
      alert(data.message);
    }

  } catch (error) {
    console.log("Forgot Password Error:", error);
    alert("Something went wrong!");
  }
}




async function handleResetPassword(e) {
  e.preventDefault();

  if (newPassword !== confirmPassword) {
    alert("New Password and Confirm Password do not match!");
    return;
  }

  if (newPassword.length < 6) {
    alert("Password must be at least 6 characters!");
    return;
  }

  try {
    const response = await fetch(
      "http://localhost:5000/reset-password",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: email,
          otp: otp,
          newPassword: newPassword
        })
      }
    );

    const data = await response.json();

    if (response.ok) {
      alert("Password reset successfully! Please login.");

      setShowForgotPassword(false);
      setOtp("");
      setNewPassword("");
      setConfirmPassword("");
      setPassword("");

    } else {
      alert(data.message);
    }

  } catch (error) {
    console.log("Reset Password Error:", error);
    alert("Something went wrong!");
  }
}




  return (
    <div>
      <h1>Login to FarmDirect</h1>

      <form onSubmit={handleLogin}>
        <div>
          <label>Email:</label>
          <input type="email" placeholder="Enter your email" value={email} onChange={function (e){setEmail(e.target.value);}}/>
        </div>

        <br />
        <div>
          <label>Password:</label>
          <input type="password" placeholder="Enter your password" value={password} onChange={function (e) {setPassword(e.target.value);}}/>
        </div>
        <br/>

        <button type="submit">Login</button>


        <br />
        
        <button
          type="button"
          onClick={handleForgotPassword}
        >
          Forgot Password?
        </button>



      </form>



{showForgotPassword && (
  <div>
    <h2>Reset Your Password</h2>

    <form onSubmit={handleResetPassword}>
      <div>
        <label>OTP:</label>
        <input
          type="text"
          placeholder="Enter 6-digit OTP"
          value={otp}
          onChange={function(e) {
            setOtp(e.target.value);
          }}
          maxLength="6"
          required
        />
      </div>

      <br />

      <div>
        <label>New Password:</label>
        <input
          type="password"
          placeholder="Enter new password"
          value={newPassword}
          onChange={function(e) {
            setNewPassword(e.target.value);
          }}
          required
        />
      </div>

      <br />

      <div>
        <label>Confirm New Password:</label>
        <input
          type="password"
          placeholder="Confirm new password"
          value={confirmPassword}
          onChange={function(e) {
            setConfirmPassword(e.target.value);
          }}
          required
        />
      </div>

      <br />

      <button type="submit">
        Reset Password
      </button>
    </form>
  </div>
)}



    </div>
  );
}

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("");

  async function handleRegister(e) {
    e.preventDefault();
  
    try {
      const response = await fetch("http://localhost:5000/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: name,
          email: email,
          password: password,
          role: role
        })
      });

      const data = await response.json();

      if (response.ok) {
        alert("Registration successful!");
        console.log(data);
      } else {
         console.log("Registration error:", data);
         alert(data.error || data.message);
      }
    } catch (error) {
      console.log("Error:", error);
      alert("Something went wrong!");
    }
    
  }

  return (
    <div>
      <h1>Create FarmDirect Account</h1>

      <form onSubmit={handleRegister}>
        <div>
          <label>Name:</label>
          <input type="text" placeholder="Enter your name" value={name}
           onChange={function(e) {setName(e.target.value); 
          }}/>
        </div>
        <br/>

        <div>
          <label>Email:</label>
          <input
            type="email" value={email}
            placeholder="Enter your email" onChange={function (e) {setEmail(e.target.value);
  }}
/>
        </div>
        <br />

        <div>
          <label>Password:</label>
          <input
            type="password"
            placeholder="Create password"
            value={password}
            onChange={function (e) {setPassword(e.target.value);
  }}
/>
        </div>
        <br/>

        <div>
          <label>Select Role:</label>

          <select value={role} onChange={function (e) {
            setRole(e.target.value);
          }}>

            <option value="">Select Role</option>
            <option value="farmer">Farmer</option>
            <option value="customer">Customer</option>
          </select>
        </div>
        <br/>

        <button type="submit">Register</button>
      </form>
    </div>
  );
}



function FarmerDashboard() {
  const user = JSON.parse(localStorage.getItem("user"));
  const navigate = useNavigate();
  return (
    <div>
      <h1>Welcome to Farmer Dashboard</h1>
      <h2>Farmer Name: {user.name}</h2>
      <p>Role: {user.role}</p>
      <h3>Farmer Menu</h3>

      <Link to="/my-products">My Products</Link>
      <br/>

      <Link to="/add-product">Add Product</Link>
      <br/>

      <Link to="/farmer-orders">Received Orders</Link>
      <button onClick={function () {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
      }}>Logout</button>
      <p>Manage your products and customer orders here.</p>
    </div>
  );
}


function CustomerDashboard() {
  const user = JSON.parse(localStorage.getItem("user"));
  const navigate = useNavigate();
  return (
    <div>
      <h1>Welcome to Customer Dashboard</h1>
      <h2>Customer Name: {user.name}</h2>
      <p>Role: {user.role}</p>

      <h3>Customer Menu</h3>
      <Link to="/products">Browse Products</Link>
      <br/>
      <Link to="/my-orders">My Orders</Link>
      <br/>
      <Link to="/profile">My Profile</Link>
      <br/>
      <button onClick={function () {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
      }}>Logout</button>

      <p>Browse fresh products and manage your orders here.</p>
    </div>
  );
}


function MyProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editingProduct, setEditingProduct] = useState(null);

  const [editForm, setEditForm] = useState({
    name: "",
    description: "",
    price: "",
    quantity: "",
    category: ""
  });

  async function getMyProducts() {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch("http://localhost:5000/my-products", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (response.ok) {
        setProducts(data.products);
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.log(error);
      alert("Something went wrong!");
    }

    setLoading(false);
  }

  async function deleteProduct(id) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) {
      return;
    }

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/products/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (response.ok) {
        alert("Product deleted successfully!");

        setProducts(products.filter(function(product) {
          return product._id !== id;
        }));
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.log(error);
      alert("Something went wrong!");
    }
  }

  function handleEdit(product) {
    setEditingProduct(product._id);

    setEditForm({
      name: product.name,
      description: product.description,
      price: product.price,
      quantity: product.quantity,
      category: product.category
    });
  }

  async function updateProduct(id) {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/products/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            name: editForm.name,
            description: editForm.description,
            price: Number(editForm.price),
            quantity: Number(editForm.quantity),
            category: editForm.category
          })
        }
      );

      const data = await response.json();

      if (response.ok) {
        alert("Product updated successfully!");

        setProducts(products.map(function(product) {
          if (product._id === id) {
            return data.product;
          }

          return product;
        }));

        setEditingProduct(null);
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.log(error);
      alert("Something went wrong!");
    }
  }

  useEffect(function() {
    getMyProducts();
  }, []);

  return (
    <div>
      <h1>My Products</h1>

      {loading ? (
        <p>Loading products...</p>
      ) : products.length === 0 ? (
        <p>No products added yet.</p>
      ) : (
        products.map(function(product) {
          return (
            <div key={product._id}>
              {editingProduct === product._id ? (
                <div>
                  <h3>Edit Product</h3>

                  <input
                    type="text"
                    placeholder="Product Name"
                    value={editForm.name}
                    onChange={function(e) {
                      setEditForm({...editForm, name: e.target.value});
                    }}
                  />

                  <br /><br />

                  <textarea
                    placeholder="Description"
                    value={editForm.description}
                    onChange={function(e) {
                      setEditForm({...editForm, description: e.target.value});
                    }}
                  />

                  <br /><br />

                  <input
                    type="number"
                    placeholder="Price"
                    value={editForm.price}
                    onChange={function(e) {
                      setEditForm({...editForm, price: e.target.value});
                    }}
                  />

                  <br /><br />

                  <input
                    type="number"
                    placeholder="Quantity"
                    value={editForm.quantity}
                    onChange={function(e) {
                      setEditForm({...editForm, quantity: e.target.value});
                    }}
                  />

                  <br /><br />

                  <input
                    type="text"
                    placeholder="Category"
                    value={editForm.category}
                    onChange={function(e) {
                      setEditForm({...editForm, category: e.target.value});
                    }}
                  />

                  <br /><br />

                  <button onClick={function() {
                    updateProduct(product._id);
                  }}>
                    Save Changes
                  </button>

                  <button onClick={function() {
                    setEditingProduct(null);
                  }}>
                    Cancel
                  </button>
                </div>
              ) : (
                <div>
                  <h3>{product.name}</h3>
                  <p>{product.description}</p>
                  <p>Price: Rs. {product.price}</p>
                  <p>Quantity: {product.quantity}</p>
                  <p>Category: {product.category}</p>

                  <button onClick={function() {
                    handleEdit(product);
                  }}>
                    Edit
                  </button>

                  <button onClick={function() {
                    deleteProduct(product._id);
                  }}>
                    Delete
                  </button>
                </div>
              )}

              <hr />
            </div>
          );
        })
      )}
    </div>
  );
}


function AddProduct() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [category, setCategory] = useState("");
  const [selectedImages, setSelectedImages] = useState([]);


  async function handleImageUpload() {
  if (selectedImages.length === 0) {
    alert("Please select product images first!");
    return [];
  }

  try {
    const token = localStorage.getItem("token");
    const formData = new FormData();

    selectedImages.forEach(function(image) {
      formData.append("images", image);
    });

    const response = await fetch(
      "http://localhost:5000/products/upload-images",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      }
    );

    const data = await response.json();

    if (response.ok) {
      alert("Product images uploaded successfully!");
      return data.images;
    } else {
      alert(data.message);
      return [];
    }

  } catch (error) {
    console.log("Product Image Upload Error:", error.message);
    return [];
  }
}

  
  async function handleAddProduct(e) {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");

      const uploadedImages = await handleImageUpload();

      if (selectedImages.length > 0 && uploadedImages.length === 0) {
        return;
      }

      const response = await fetch("http://localhost:5000/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: name,
          description: description,
          price: Number(price),
          quantity: Number(quantity),
          category: category,
          images: uploadedImages
        })
      });

      const data = await response.json();

      if (response.ok) {
        alert("Product added successfully!");
        navigate("/my-products");
      } else {
        alert(data.message);
      }

    } catch (error) {
      console.log(error);
      alert("Something went wrong!");
    }
  }

  return (
    <div>
      <h1>Add New Product</h1>

      <div>
        <label>Product Images:</label>
      
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={function(e) {
            setSelectedImages(Array.from(e.target.files));
          }}
        />
      </div>
      
      <br />

      <form onSubmit={handleAddProduct}>

        <div>
          <label>Product Name:</label>
          <input
            type="text"
            value={name}
            onChange={function(e) {
              setName(e.target.value);
            }}
            required
          />
        </div>

        <br />

        <div>
          <label>Description:</label>
          <textarea
            value={description}
            onChange={function(e) {
              setDescription(e.target.value);
            }}
            required
          />
        </div>

        <br />

        <div>
          <label>Price (Rs.):</label>
          <input
            type="number"
            value={price}
            onChange={function(e) {
              setPrice(e.target.value);
            }}
            required
          />
        </div>

        <br />

        <div>
          <label>Quantity:</label>
          <input
            type="number"
            value={quantity}
            onChange={function(e) {
              setQuantity(e.target.value);
            }}
            required
          />
        </div>

        <br />

        <div>
          <label>Category:</label>
          <select
            value={category}
            onChange={function(e) {
              setCategory(e.target.value);
            }}
            required
          >
            <option value="">Select Category</option>
            <option value="Fruits">Fruits</option>
            <option value="Vegetables">Vegetables</option>
            <option value="Grains">Grains</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <br />

        <button type="submit">Add Product</button>

      </form>
    </div>
  );
}



function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("default");

  async function getProducts() {
    try {
      const response = await fetch("http://localhost:5000/products");
      const data = await response.json();

      if (response.ok) {
        setProducts(data.products);
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.log(error);
      alert("Something went wrong!");
    }

    setLoading(false);
  }

  useEffect(function() {
    getProducts();
  }, []);

  const filteredProducts = products.filter(function(product) {
    const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === "All" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  if (sort === "low") {
    filteredProducts.sort(function(a, b) {
      return a.price - b.price;
    });
  }

  if (sort === "high") {
    filteredProducts.sort(function(a, b) {
      return b.price - a.price;
    });
  }

  return (
    <div>
      <h1>Available Products</h1>

      <input
        type="text"
        placeholder="Search products by name..."
        value={search}
        onChange={function(e) {
          setSearch(e.target.value);
        }}
      />

      <select
        value={category}
        onChange={function(e) {
          setCategory(e.target.value);
        }}
      >
        <option value="All">All Categories</option>
        <option value="Fruits">Fruits</option>
        <option value="Vegetables">Vegetables</option>
        <option value="Grains">Grains</option>
        <option value="Dairy">Dairy</option>
      </select>

      <select
        value={sort}
        onChange={function(e) {
          setSort(e.target.value);
        }}
      >
        <option value="default">Sort By Price</option>
        <option value="low">Price: Low to High</option>
        <option value="high">Price: High to Low</option>
      </select>

      {loading ? (
        <p>Loading products...</p>
      ) : filteredProducts.length === 0 ? (
        <p>No matching products found.</p>
      ) : (
        filteredProducts.map(function(product) {
          return (
            <div key={product._id}>
              <h3>{product.name}</h3>

              <p>Price: Rs. {product.price}</p>
              <p>Category: {product.category}</p>

              <Link to={`/products/${product._id}`}>
                View Details
              </Link>

              <hr />
            </div>
          );
        })
      )}
    </div>
  );
}


function ProductDetails() {
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState("");
  const [loading, setLoading] = useState(true);

  const { id } = useParams();

  async function getProductDetails() {
    try {
      const response = await fetch(`http://localhost:5000/products/${id}`);
      const data = await response.json();

      if (response.ok) {
        setProduct(data.product);
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.log(error);
      alert("Something went wrong!");
    }

    setLoading(false);
  }

  async function placeOrder() {
    try {
      const token = localStorage.getItem("token");
      const orderQuantity = Number(quantity);

      if (!orderQuantity || orderQuantity <= 0) {
        alert("Please enter a valid quantity");
        return;
      }

      if (orderQuantity > product.quantity) {
        alert("Not enough stock available");
        return;
      }

      const response = await fetch("http://localhost:5000/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          productId: product._id,
          quantity: orderQuantity
        })
      });

      const data = await response.json();

      if (response.ok) {
        alert("Order placed successfully!");
        setQuantity("");
        getProductDetails();
      } else {
        alert(data.message);
      }

    } catch (error) {
      console.log(error);
      alert("Something went wrong!");
    }
  }

  useEffect(function() {
    getProductDetails();
  }, [id]);

  if (loading) {
    return <p>Loading product details...</p>;
  }

  if (!product) {
    return <p>Product not found.</p>;
  }

  return (
    <div>
      <h1>{product.name}</h1>

      {product.images && product.images.length > 0 && (
  <div>
    <h3>Product Images</h3>

    {product.images.map(function(image, index) {
      return (
        <img
          key={index}
          src={image}
          alt={product.name}
          width="200"
          height="200"
          style={{
            objectFit: "cover",
            margin: "10px",
            borderRadius: "10px"
          }}
        />
      );
    })}
  </div>
)}

      <p>Description: {product.description}</p>
      <p>Price: Rs. {product.price}</p>
      <p>Available Quantity: {product.quantity}</p>
      <p>Category: {product.category}</p>
      <p>Farmer: {product.farmer?.name}</p>

      <div>
        <h3>Place Your Order</h3>

        <input
          type="number"
          placeholder="Enter quantity"
          value={quantity}
          onChange={function(e) {
            setQuantity(e.target.value);
          }}
        />

        <button onClick={placeOrder}>
          Place Order
        </button>
      </div>
    </div>
  );
}



function FarmerOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantities, setQuantities] = useState({});

  async function getFarmerOrders() {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:5000/my-orders", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const data = await response.json();

      if (response.ok) {
        setOrders(data.orders);
      } else {
        alert(data.message);
      }

    } catch (error) {
      console.log(error);
      alert("Something went wrong!");
    }

    setLoading(false);
  }

  async function updateOrderStatus(orderId, status) {
  try {
    const token = localStorage.getItem("token");

    const response = await fetch(
      `http://localhost:5000/orders/${orderId}/status`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: status })
      }
    );

    const data = await response.json();

    if (response.ok) {
      alert(data.message);
      getFarmerOrders();
    } else {
      alert(data.message);
    }

  } catch (error) {
    console.log(error);
    alert("Something went wrong!");
  }
}



async function handleCancellationDecision(orderId, decision) {
  try {
    const token = localStorage.getItem("token");

    const response = await fetch(
      `http://localhost:5000/orders/${orderId}/cancellation-decision`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          decision: decision
        })
      }
    );

    const data = await response.json();

    if (response.ok) {
      alert(data.message);
      getFarmerOrders();
    } else {
      alert(data.message);
    }

  } catch (error) {
    console.log(error);
    alert("Something went wrong!");
  }
}



  useEffect(function() {
    getFarmerOrders();
  }, []);

  return (
    <div>
      <h1>Received Orders</h1>

      {loading ? (
        <p>Loading orders...</p>
      ) : orders.length === 0 ? (
        <p>No orders received yet.</p>
      ) : (
        orders.map(function(order) {
          return (
            <div key={order._id}>
              <h3>Order Details</h3>

              <p>Product: {order.product?.name}</p>
              <p>Customer: {order.customer?.name}</p>
              <p>Quantity: {order.quantity}</p>
              <p>Total Price: Rs. {order.totalPrice}</p>
              <p>Status: {order.status}</p>

              {order.cancellationRequestStatus === "pending" && (
                <div>
                  <p>
                    Cancellation Reason: {order.cancellationReason}
                  </p>
              
                  <button
                    onClick={function() {
                      handleCancellationDecision(order._id, "approved");
                    }}
                  >
                    Approve Cancellation
                  </button>
              
                  <button
                    onClick={function() {
                      handleCancellationDecision(order._id, "rejected");
                    }}
                  >
                    Reject Cancellation
                  </button>
                </div>
              )}



              {order.status === "pending" && (
                <div>
                  <button onClick={function() {
                    updateOrderStatus(order._id, "accepted");
                  }}>Accept Order</button>

                  <button onClick={function() {
                    updateOrderStatus(order._id, "rejected");
                  }}>Reject Order</button>
                </div>
              )}


              {order.status === "accepted" && (
                <button onClick={function() {
                  updateOrderStatus(order._id, "processing");
                }}>
                  Start Processing
                </button>
              )}
              
              {order.status === "processing" && (
                <button onClick={function() {
                  updateOrderStatus(order._id, "shipped");
                }}>
                  Mark as Shipped
                </button>
              )}
              



              <hr />
            </div>
          );
        })
      )}
    </div>
  );
    }

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  async function getMyOrders() {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:5000/my-orders", {
        headers: {Authorization: `Bearer ${token}`}
      });
      const data = await response.json();
      if (response.ok) {
        setOrders(data.orders);
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.log(error);
      alert("Something went wrong!");
    }
    setLoading(false);
  }


  async function requestCancellation(orderId) {
  const reason = window.prompt("Enter cancellation reason:");

  if (!reason || !reason.trim()) {
    alert("Cancellation reason is required");
    return;
  }

  try {
    const token = localStorage.getItem("token");

    const response = await fetch(
      `http://localhost:5000/orders/${orderId}/cancellation-request`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          reason: reason
        })
      }
    );

    const data = await response.json();

    if (response.ok) {
      alert(data.message);
      getMyOrders();
    } else {
      alert(data.message);
    }

  } catch (error) {
    console.log(error);
    alert("Something went wrong!");
  }
}


async function confirmDelivery(orderId) {
  try {
    const response = await fetch(
      `http://localhost:5000/orders/${orderId}/complete`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`
        }
      }
    );

    const data = await response.json();

    if (response.ok) {
      alert("Order completed successfully!");
      getMyOrders();
    } else {
      alert(data.message);
    }

  } catch (error) {
    alert("Failed to complete order");
  }
}


  useEffect(function() {
    getMyOrders();
  }, []);
  return (
    <div>
      <h1>My Orders</h1>
      
      {loading ? (<p>Loading orders...</p>) : orders.length === 0 ? (
        <p>You have not placed any orders yet.</p>
      ) : (
        orders.map(function(order) {
          return (
            <div key = {order._id}>
              <h3>Order Details</h3>

              <p>Product: {order.product?.name}</p>
              <p>Farmer: {order.farmer?.name}</p>
              <p>Quantity: {order.quantity}</p>
              <p>Total Price: Rs. {order.totalPrice}</p>
              <p>Status: {order.status}</p>


              {order.status === "shipped" && (
                <button onClick={function() {
                  confirmDelivery(order._id);
                }}>
                  Confirm Delivery
                </button>
              )}


              {order.cancellationRequestStatus !== "none" && (
                <div>
                  <p>
                    Cancellation Request: {
                      order.cancellationRequestStatus === "pending"
                        ? "Waiting for Farmer Approval"
                        : order.cancellationRequestStatus === "approved"
                        ? "Cancellation Approved"
                        : order.cancellationRequestStatus === "rejected"
                        ? "Cancellation Rejected"
                        : "No Request"
                    }
                  </p>
              
                  {order.cancellationReason && (
                    <p>
                      Reason: {order.cancellationReason}
                    </p>
                  )}
                </div>
              )}



              {order.status === "accepted" &&
                order.cancellationRequestStatus !== "pending" &&
                order.cancellationRequestStatus !== "approved" && (
                  <button onClick={function() {
                    requestCancellation(order._id);
                  }}>
                    Request Cancellation
                  </button>
              )}
              <hr />
            </div>  
          )
        })
    
    
  )}
  </div>
  
  );
}    
  
function Profile() {
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    role: "",
    phone: "",
    address: "",
    profileImage: ""
  });

  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  async function getProfile() {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch("http://localhost:5000/profile", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (response.ok) {
        setProfile({
          name: data.user.name,
          email: data.user.email,
          role: data.user.role,
          phone: data.user.phone || "",
          address: data.user.address || "",
          profileImage: data.user.profileImage || ""
        });
      } else {
        alert(data.message);
      }

    } catch (error) {
      console.log(error);
      alert("Something went wrong!");
    }

    setLoading(false);
  }


  async function handleImageUpload() {
    if (!selectedImage) {
      alert("Please select an image first!");
      return;
    }
  
    try {
      const token = localStorage.getItem("token");
  
      const formData = new FormData();
      formData.append("profileImage", selectedImage);
  
      const response = await fetch(
        "http://localhost:5000/profile/upload-image",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: formData
        }
      );
  
      const data = await response.json();
  
      if (response.ok) {
        alert("Profile image uploaded successfully!");
        setSelectedImage(null);
        getProfile();
      } else {
        alert(data.message);
      }
  
    } catch (error) {
      console.log(error);
      alert("Image upload failed!");
    }
  }


  async function handleChangePassword(e) {
    e.preventDefault();
  
    if (newPassword !== confirmPassword) {
      alert("New password and confirm password do not match!");
      return;
    }
  
    try {
      const token = localStorage.getItem("token");
  
      const response = await fetch(
        "http://localhost:5000/change-password",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            currentPassword: currentPassword,
            newPassword: newPassword
          })
        }
      );
  
      const data = await response.json();
  
      if (response.ok) {
        alert("Password changed successfully!");
  
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
  
      } else {
        alert(data.message);
      }
  
    } catch (error) {
      console.log(error);
      alert("Something went wrong!");
    }
  }


  async function handleUpdate(e) {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");

      const response = await fetch("http://localhost:5000/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: profile.name,
          phone: profile.phone,
          address: profile.address
        })
      });

      const data = await response.json();

      if (response.ok) {
        alert("Profile updated successfully!");

        const oldUser = JSON.parse(localStorage.getItem("user") || "{}");

        localStorage.setItem("user", JSON.stringify({
          ...oldUser,
          name: data.user.name
        }));

        getProfile();

      } else {
        alert(data.message);
      }

    } catch (error) {
      console.log(error);
      alert("Something went wrong!");
    }
  }

  useEffect(function() {
    getProfile();
  }, []);

  if (loading) {
    return <p>Loading profile...</p>;
  }

  return (
    <div>
      <h1>My Profile</h1>

      {profile.profileImage && (
        <div>
          <img
            src={profile.profileImage}
            alt="Profile"
            width="120"
            height="120"
            style={{
              borderRadius: "50%",
              objectFit: "cover"
            }}
          />
        </div>
      )}

      <input
        type="file"
        accept="image/*"
        onChange={function(e) {
          setSelectedImage(e.target.files[0]);
        }}
      />

      <button
        type="button"
        onClick={handleImageUpload}
      >
        Upload Image
      </button>

      <form onSubmit={handleUpdate}>

        <div>
          <label>Name:</label>
          <input
            type="text"
            value={profile.name}
            onChange={function(e) {
              setProfile({...profile, name: e.target.value});
            }}
            minLength={3}
            maxLength={30}
            required
          />
        </div>

        <br />

        <div>
          <label>Email:</label>
          <input
            type="email"
            value={profile.email}
            disabled
          />
        </div>

        <br />

        <div>
          <label>Role:</label>
          <input
            type="text"
            value={profile.role}
            disabled
          />
        </div>

        <br />

        <div>
          <label>Phone:</label>
          <input
            type="text"
            value={profile.phone}
            onChange={function(e) {
              setProfile({...profile, phone: e.target.value});
            }}
          />
        </div>

        <br />

        <div>
          <label>Address:</label>
          <textarea
            value={profile.address}
            onChange={function(e) {
              setProfile({...profile, address: e.target.value});
            }}
          />
        </div>

        <br />

        <button type="submit">
          Save Changes
        </button>

      </form>

      <h2>Change Password</h2>

      <form onSubmit={handleChangePassword}>
        <div>
          <label>Current Password:</label>
          <input
            type="password"
            value={currentPassword}
            onChange={function(e) {
              setCurrentPassword(e.target.value);
            }}
            required
          />
        </div>
      
        <br />
      
        <div>
          <label>New Password:</label>
          <input
            type="password"
            value={newPassword}
            onChange={function(e) {
              setNewPassword(e.target.value);
            }}
            minLength={6}
            required
          />
        </div>
      
        <br />
      
        <div>
          <label>Confirm New Password:</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={function(e) {
              setConfirmPassword(e.target.value);
            }}
            minLength={6}
            required
          />
        </div>
      
        <br />
      
        <button type="submit">
          Change Password
        </button>
      </form>


    </div>
  );
}

function AdminDashboard() {

  const [stats, setStats] = useState({
    totalUsers: 0,
    totalFarmers: 0,
    totalCustomers: 0,
    totalProducts: 0,
    totalOrders: 0
  });

  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);


  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem("token");
  
        const response = await fetch("http://localhost:5000/admin/stats", {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
  
        const data = await response.json();
  
        if (response.ok) {
          setStats(data);
        } else {
          console.log(data.message);
        }
  
      } catch (error) {
        console.log("Error fetching admin statistics:", error);
      }
    };

    const fetchUsers = async () => {
      try {
        const token = localStorage.getItem("token");
    
        const response = await fetch("http://localhost:5000/admin/users", {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
    
        const data = await response.json();
    
        if (response.ok) {
          setUsers(data.users);
        } else {
          console.log(data.message);
        }
    
      } catch (error) {
        console.log("Error fetching users:", error);
      }
    };

    const fetchProducts = async () => {
      try {
        const token = localStorage.getItem("token");
    
        const response = await fetch("http://localhost:5000/admin/products", {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
    
        const data = await response.json();
    
        if (response.ok) {
          setProducts(data.products);
        } else {
          console.log(data.message);
        }
    
      } catch (error) {
        console.log("Error fetching products:", error);
      }
    };


    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem("token");
    
        const response = await fetch("http://localhost:5000/admin/orders", {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
    
        const data = await response.json();
    
        if (response.ok) {
          setOrders(data.orders);
        } else {
          console.log(data.message);
        }
    
      } catch (error) {
        console.log("Error fetching orders:", error);
      }
    };
  
    fetchStats();
    fetchUsers();
    fetchProducts();
    fetchOrders();
  }, []);


  


  const handleUserStatus = async (userId) => {
    try {
      const token = localStorage.getItem("token");
  
      const response = await fetch(
        `http://localhost:5000/admin/users/${userId}/status`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
  
      const data = await response.json();
  
      if (response.ok) {
        alert(data.message);
  
        // Refresh users list
        const usersResponse = await fetch(
          "http://localhost:5000/admin/users",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );
  
        const usersData = await usersResponse.json();
  
        if (usersResponse.ok) {
          setUsers(usersData.users);
        }
  
      } else {
        alert(data.message);
      }
  
    } catch (error) {
      console.log("Error updating user status:", error);
    }
  };

  const handleDeleteProduct = async (productId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );
  
    if (!confirmDelete) {
      return;
    }
  
    try {
      const token = localStorage.getItem("token");
  
      const response = await fetch(
        `http://localhost:5000/admin/products/${productId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
  
      const data = await response.json();
  
      if (response.ok) {
        alert(data.message);
  
        setProducts((prevProducts) =>
          prevProducts.filter((product) => product._id !== productId)
        );
      } else {
        alert(data.message);
      }
  
    } catch (error) {
      console.log("Error deleting product:", error);
    }
  };


  
  return (
    <div style={{
      display: "flex",
      minHeight: "100vh",
      backgroundColor: "#f4f6f9",
      fontFamily: "Arial, sans-serif"
    }}>
  
      {/* Sidebar */}
      <div style={{
        width: "230px",
        backgroundColor: "#174c32",
        color: "white",
        padding: "25px 20px"
      }}>
        <h2>🌱 FarmDirect</h2>
        <p>Admin Panel</p>
  
        <hr />
  
        <h4>Dashboard</h4>
        <h4>Manage Users</h4>
        <h4>Manage Products</h4>
        <h4>Manage Orders</h4>
      </div>
  
      {/* Main Content */}
      <div style={{
        flex: 1,
        padding: "30px"
      }}>
  
        <h1>Welcome to Admin Dashboard</h1>
        <p>You are logged in as Admin.</p>
  
        <h2>Dashboard Statistics</h2>
  
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "20px",
          marginTop: "25px"
        }}>
  
          {[
            { title: "Total Users", value: stats.totalUsers },
            { title: "Total Farmers", value: stats.totalFarmers },
            { title: "Total Customers", value: stats.totalCustomers },
            { title: "Total Products", value: stats.totalProducts },
            { title: "Total Orders", value: stats.totalOrders }
          ].map((item, index) => (
            <div key={index} style={{
              backgroundColor: "white",
              padding: "25px",
              borderRadius: "12px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.08)"
            }}>
              <h3>{item.title}</h3>
              <h1 style={{ color: "#218838" }}>
                {item.value}
              </h1>
            </div>
          ))}
  
        </div>
  
        <h2 style={{ marginTop: "40px" }}>Management</h2>



        <h2 style={{ marginTop: "40px" }}>All Users</h2>

        <div style={{
          backgroundColor: "white",
          padding: "20px",
          borderRadius: "12px",
          marginTop: "20px",
          overflowX: "auto"
        }}>
          <table style={{
            width: "100%",
            borderCollapse: "collapse"
          }}>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Phone</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
        
            <tbody>
              {users.map((user) => (
                <tr key={user._id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.role}</td>
                  <td>{user.phone || "N/A"}</td>
                  <td>{user.isActive ? "Active" : "Inactive"}</td>
                  <td>
                    <button
                      onClick={() => handleUserStatus(user._id)}
                      style={{
                        padding: "8px 12px",
                        backgroundColor: user.isActive ? "#dc3545" : "#218838",
                        color: "white",
                        border: "none",
                        borderRadius: "5px",
                        cursor: "pointer"
                      }}
                    >
                      {user.isActive ? "Deactivate" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

          <h2 style={{ marginTop: "40px" }}>All Products</h2>

          <div style={{
            backgroundColor: "white",
            padding: "20px",
            borderRadius: "12px",
            marginTop: "20px",
            overflowX: "auto"
          }}>
            <table style={{
              width: "100%",
              borderCollapse: "collapse"
            }}>
              <thead>
                <tr>
                  <th>Product Name</th>
                  <th>Price</th>
                  <th>Category</th>
                  <th>Quantity</th>
                  <th>Farmer Name</th>
                  <th>Farmer Email</th>
                  <th>Action</th>
                </tr>
              </thead>
          
              <tbody>
                {products.map((product) => (
                  <tr key={product._id}>
                    <td>{product.name}</td>
                    <td>₹{product.price}</td>
                    <td>{product.category}</td>
                    <td>{product.quantity} Kg</td>
                    <td>{product.farmer?.name || "N/A"}</td>
                    <td>{product.farmer?.email || "N/A"}</td>
                    <td>
                      <button
                        onClick={() => handleDeleteProduct(product._id)}
                        style={{
                          padding: "8px 12px",
                          backgroundColor: "#dc3545",
                          color: "white",
                          border: "none",
                          borderRadius: "5px",
                          cursor: "pointer"
                        }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>



          <h2 style={{ marginTop: "40px" }}>All Orders</h2>

          <div style={{
            backgroundColor: "white",
            padding: "20px",
            borderRadius: "12px",
            marginTop: "20px",
            overflowX: "auto"
          }}>
            <table style={{
              width: "100%",
              borderCollapse: "collapse"
            }}>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer Name</th>
                  <th>Customer Email</th>
                  <th>Total Amount</th>
                  <th>Status</th>
                  <th>Order Date</th>
                </tr>
              </thead>
          
              <tbody>
                {orders.map((order) => (
                  <tr key={order._id}>
                    <td>{order._id}</td>
                    <td>{order.customer?.name || "N/A"}</td>
                    <td>{order.customer?.email || "N/A"}</td>
                    <td>₹{order.totalPrice}</td>
                    <td>{order.status || "Pending"}</td>
                    <td>
                      {order.createdAt
                        ? new Date(order.createdAt).toLocaleDateString()
                        : new Date(
                            parseInt(order._id.substring(0, 8), 16) * 1000
                          ).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>


        



  
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "20px"
        }}>
  
          <div style={{
            backgroundColor: "white",
            padding: "25px",
            borderRadius: "12px"
          }}>
            <h3>👥 Manage Users</h3>
            <p>View and manage farmers and customers.</p>
          </div>
  
          <div style={{
            backgroundColor: "white",
            padding: "25px",
            borderRadius: "12px"
          }}>
            <h3>📦 Manage Products</h3>
            <p>View and manage all products.</p>
          </div>
  
          <div style={{
            backgroundColor: "white",
            padding: "25px",
            borderRadius: "12px"
          }}>
            <h3>🛒 Manage Orders</h3>
            <p>View and manage customer orders.</p>
          </div>
  
        </div>
      </div>
    </div>
  );

}

function App() {
  return (
    <div>
      <Navbar />

      <Routes>
      <Route path="/" element= {<Home/>} />
      <Route path="/login" element= {<Login/>} />
      <Route path="/register" element= {<Register/>} />

      <Route path="/farmer-dashboard" element={<FarmerDashboard />} />
      <Route path="/customer-dashboard" element={<CustomerDashboard />} />
      <Route path="/admin-dashboard" element={<AdminDashboard />} />
      <Route path="/my-products" element={<MyProducts />} />
      <Route path="/add-product" element={<AddProduct />} />
      <Route path="/farmer-orders" element={<FarmerOrders />} />
      <Route path="/products" element={<Products />} />
      <Route path="/products/:id" element={<ProductDetails />} />
      <Route path="/my-orders" element={<MyOrders />} />
      <Route path="/profile" element={<Profile />} />
      </Routes>
    </div>
    
  );
} 


function Navbar() {
  return (
    <nav>
      <Link to="/">Home</Link>
      {" | "}
      <Link to="/login">Login</Link>
      {" | "}
      <Link to="/register">Register</Link>
    </nav>
  );
}

export default App;