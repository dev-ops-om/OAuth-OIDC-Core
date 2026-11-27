import mongoose from "mongoose";
import bcrypt from "bcrypt";

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, "Username is required"],
      trim: true,
      minlength: [2, "Username must be at least 2 characters"],
      maxlength: [50, "Username cannot exceed 50 characters"],
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true, // always store emails in lowercase
      trim: true,
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters"],
      select: false, 
    },

    isVerified: {
      type: Boolean,
      default: false,
    },

    // We store the HASH of the refresh token, not the raw token
    // Why? If DB is breached, attacker can't use a hash to authenticate
    refreshTokenHash: {
      type: String,
      default: null,
      select: false, // also hide this from default queries
    },
  },
  {
    timestamps: true, 
  }
);


userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return;

  
  this.password = await bcrypt.hash(this.password, 12);
  
});


userSchema.methods.comparePassword = async function (candidatePassword) {
 
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model("User", userSchema);

export default User;