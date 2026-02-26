import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Separator } from '../components/ui/separator';
import { User, Mail, Lock, Eye, EyeOff, Camera, Phone, MapPin, AlertCircle, Ruler, Scale } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { usersAPI, authAPI } from '../services/api';

const Profile = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, loading, login, register, loginWithGoogle, logout, updateUser } = useAuth();
  const fileInputRef = useRef(null);
  
  const [showPassword, setShowPassword] = useState(false);
  const [activeTab, setActiveTab] = useState('login');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [changePasswordData, setChangePasswordData] = useState({ current: '', new_pass: '', confirm: '' });
  
  // Login state
  const [loginData, setLoginData] = useState({
    email: '',
    password: ''
  });
  
  // Signup state
  const [signupData, setSignupData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  // Profile edit state
  const [profileData, setProfileData] = useState({
    name: '',
    phone: '',
    nric: '',
    address: '',
    emergency_contact: '',
    emergency_contact_phone: '',
    height: '',
    weight: ''
  });

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || '',
        phone: user.phone || '',
        nric: user.nric || '',
        address: user.address || '',
        emergency_contact: user.emergency_contact || '',
        emergency_contact_phone: user.emergency_contact_phone || '',
        height: user.height || '',
        weight: user.weight || ''
      });
    }
  }, [user]);

  const handleLogin = async (e) => {
    e.preventDefault();
    
    if (!loginData.email || !loginData.password) {
      toast.error('Please fill in all fields');
      return;
    }
    
    setIsSubmitting(true);
    try {
      const response = await login(loginData.email, loginData.password);
      toast.success('Welcome back!');
      
      // Redirect based on role
      const dashboardPath = response.user.role === 'admin' 
        ? '/admin/dashboard' 
        : response.user.role === 'host'
        ? '/host/dashboard'
        : '/client/dashboard';
      navigate(dashboardPath);
    } catch (error) {
      toast.error(error.message || 'Login failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    
    if (!signupData.name || !signupData.email || !signupData.password || !signupData.confirmPassword) {
      toast.error('Please fill in all fields');
      return;
    }
    
    if (signupData.password !== signupData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    
    if (signupData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    
    setIsSubmitting(true);
    try {
      await register(signupData.name, signupData.email, signupData.password);
      toast.success('Account created! Welcome to Seeker Adventure');
      navigate('/client/dashboard');
    } catch (error) {
      toast.error(error.message || 'Registration failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = () => {
    loginWithGoogle();
  };

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const updateData = {
        ...profileData,
        height: profileData.height ? parseFloat(profileData.height) : null,
        weight: profileData.weight ? parseFloat(profileData.weight) : null
      };
      
      const updatedUser = await usersAPI.updateProfile(updateData);
      updateUser(updatedUser);
      toast.success('Profile updated successfully');
      setEditMode(false);
    } catch (error) {
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const result = await usersAPI.uploadAvatar(file);
      updateUser({ ...user, avatar: result.avatar });
      toast.success('Avatar updated');
    } catch (error) {
      toast.error(error.message || 'Failed to upload avatar');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-16">
        <div className="w-8 h-8 border-4 border-[#EB5A7E] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // Authenticated user view
  if (isAuthenticated && user) {
    return (
      <div className="min-h-screen bg-gray-50 pt-16">
        <div className="max-w-3xl mx-auto px-4 py-12">
          <Card>
            <CardContent className="pt-6">
              {/* Profile Header */}
              <div className="flex items-center gap-6 mb-8">
                <div className="relative">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#EB5A7E] to-[#F5A623] flex items-center justify-center overflow-hidden">
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-12 h-12 text-white" />
                    )}
                  </div>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-0 right-0 w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-gray-50"
                  >
                    <Camera className="w-4 h-4 text-gray-600" />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">{user.name}</h1>
                  <p className="text-gray-600">{user.email}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="px-2 py-0.5 bg-[#5ABFBB]/20 text-[#5ABFBB] text-xs font-medium rounded-full">
                      {user.client_id}
                    </span>
                    <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs font-medium rounded-full capitalize">
                      {user.role}
                    </span>
                  </div>
                </div>
              </div>

              {/* Profile Form */}
              <form onSubmit={handleProfileUpdate}>
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>Full Name</Label>
                      <Input
                        value={profileData.name}
                        onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                        disabled={!editMode}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>Phone Number</Label>
                      <Input
                        value={profileData.phone}
                        onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                        disabled={!editMode}
                        placeholder="+60 XX-XXX XXXX"
                        className="mt-1"
                      />
                    </div>
                  </div>

                  <div>
                    <Label>NRIC / Passport Number</Label>
                    <Input
                      value={profileData.nric}
                      onChange={(e) => setProfileData({ ...profileData, nric: e.target.value })}
                      disabled={!editMode}
                      placeholder="XXXXXX-XX-XXXX"
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label>Address</Label>
                    <Input
                      value={profileData.address}
                      onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
                      disabled={!editMode}
                      placeholder="Your full address"
                      className="mt-1"
                    />
                  </div>

                  <Separator />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>Emergency Contact Name</Label>
                      <Input
                        value={profileData.emergency_contact}
                        onChange={(e) => setProfileData({ ...profileData, emergency_contact: e.target.value })}
                        disabled={!editMode}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>Emergency Contact Phone</Label>
                      <Input
                        value={profileData.emergency_contact_phone}
                        onChange={(e) => setProfileData({ ...profileData, emergency_contact_phone: e.target.value })}
                        disabled={!editMode}
                        placeholder="+60 XX-XXX XXXX"
                        className="mt-1"
                      />
                    </div>
                  </div>

                  <Separator />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>Height (cm)</Label>
                      <Input
                        type="number"
                        value={profileData.height}
                        onChange={(e) => setProfileData({ ...profileData, height: e.target.value })}
                        disabled={!editMode}
                        placeholder="e.g., 170"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>Weight (kg)</Label>
                      <Input
                        type="number"
                        value={profileData.weight}
                        onChange={(e) => setProfileData({ ...profileData, weight: e.target.value })}
                        disabled={!editMode}
                        placeholder="e.g., 65"
                        className="mt-1"
                      />
                    </div>
                  </div>

                  <Separator />

                  {/* Change Password Section */}
                  {user.auth_provider !== 'google' && (
                    <div>
                      <button
                        type="button"
                        onClick={() => setShowChangePassword(!showChangePassword)}
                        className="flex items-center gap-2 text-sm font-medium text-[#EB5A7E] hover:underline"
                        data-testid="change-password-toggle"
                      >
                        <Lock className="w-4 h-4" />
                        {showChangePassword ? 'Hide' : 'Change Password'}
                      </button>

                      {showChangePassword && (
                        <div className="mt-4 p-4 bg-gray-50 rounded-lg space-y-3">
                          <div>
                            <Label>Current Password</Label>
                            <Input
                              type="password"
                              value={changePasswordData.current}
                              onChange={(e) => setChangePasswordData({ ...changePasswordData, current: e.target.value })}
                              placeholder="Enter current password"
                              className="mt-1"
                              data-testid="current-password-input"
                            />
                          </div>
                          <div>
                            <Label>New Password</Label>
                            <Input
                              type="password"
                              value={changePasswordData.new_pass}
                              onChange={(e) => setChangePasswordData({ ...changePasswordData, new_pass: e.target.value })}
                              placeholder="Min. 6 characters"
                              className="mt-1"
                              data-testid="new-password-input"
                            />
                          </div>
                          <div>
                            <Label>Confirm New Password</Label>
                            <Input
                              type="password"
                              value={changePasswordData.confirm}
                              onChange={(e) => setChangePasswordData({ ...changePasswordData, confirm: e.target.value })}
                              placeholder="Confirm new password"
                              className="mt-1"
                              data-testid="confirm-new-password-input"
                            />
                          </div>
                          <Button
                            type="button"
                            data-testid="change-password-submit"
                            className="bg-[#EB5A7E] hover:bg-[#d64566] text-white"
                            disabled={isSubmitting}
                            onClick={async () => {
                              if (!changePasswordData.current || !changePasswordData.new_pass) {
                                toast.error('Fill in all password fields'); return;
                              }
                              if (changePasswordData.new_pass !== changePasswordData.confirm) {
                                toast.error('New passwords do not match'); return;
                              }
                              if (changePasswordData.new_pass.length < 6) {
                                toast.error('Password must be at least 6 characters'); return;
                              }
                              setIsSubmitting(true);
                              try {
                                await authAPI.changePassword(changePasswordData.current, changePasswordData.new_pass);
                                toast.success('Password changed successfully!');
                                setShowChangePassword(false);
                                setChangePasswordData({ current: '', new_pass: '', confirm: '' });
                              } catch (err) { toast.error(err.message); }
                              finally { setIsSubmitting(false); }
                            }}
                          >
                            {isSubmitting ? 'Changing...' : 'Update Password'}
                          </Button>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex justify-between pt-4">
                    {editMode ? (
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setEditMode(false)}
                        >
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          disabled={isSubmitting}
                          className="bg-[#EB5A7E] hover:bg-[#d64566]"
                        >
                          {isSubmitting ? 'Saving...' : 'Save Changes'}
                        </Button>
                      </div>
                    ) : (
                      <Button
                        type="button"
                        onClick={() => setEditMode(true)}
                        className="bg-[#5ABFBB] hover:bg-[#4aa9a5]"
                      >
                        Edit Profile
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleLogout}
                      className="text-red-600 border-red-200 hover:bg-red-50"
                    >
                      Logout
                    </Button>
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Login/Signup view for unauthenticated users
  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      <div className="max-w-md mx-auto px-4 py-12">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center mb-6">
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-[#EB5A7E] to-[#F5A623] rounded-full flex items-center justify-center">
                <User className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Welcome to Seeker Adventure</h1>
              <p className="text-gray-600 text-sm">
                Sign in to book adventures and manage your trips
              </p>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="login" data-testid="login-tab">Login</TabsTrigger>
                <TabsTrigger value="signup" data-testid="signup-tab">Sign Up</TabsTrigger>
              </TabsList>

              {/* Login Tab */}
              <TabsContent value="login">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <Label htmlFor="login-email">Email</Label>
                    <div className="relative mt-1">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <Input
                        id="login-email"
                        data-testid="login-email"
                        type="email"
                        placeholder="your@email.com"
                        className="pl-10"
                        value={loginData.email}
                        onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="login-password">Password</Label>
                    <div className="relative mt-1">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <Input
                        id="login-password"
                        data-testid="login-password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Enter your password"
                        className="pl-10 pr-10"
                        value={loginData.password}
                        onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    data-testid="login-submit"
                    disabled={isSubmitting}
                    className="w-full bg-gradient-to-r from-[#EB5A7E] to-[#F5A623] hover:from-[#d64566] hover:to-[#e09316] text-white h-11"
                  >
                    {isSubmitting ? 'Logging in...' : 'Login'}
                  </Button>

                  <button
                    type="button"
                    data-testid="forgot-password-btn"
                    onClick={() => setShowForgotPassword(true)}
                    className="w-full text-center text-sm text-[#EB5A7E] hover:underline mt-1"
                  >
                    Forgot password?
                  </button>
                </form>

                {/* Forgot Password Modal */}
                {showForgotPassword && (
                  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowForgotPassword(false)}>
                    <div className="bg-white rounded-xl p-6 w-full max-w-sm" onClick={e => e.stopPropagation()}>
                      <h3 className="text-lg font-bold text-gray-900 mb-2">Reset Password</h3>
                      <p className="text-sm text-gray-500 mb-4">Enter your email and we'll send you a reset link.</p>
                      <Input
                        type="email"
                        placeholder="your@email.com"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        data-testid="forgot-email-input"
                        className="mb-4"
                      />
                      <div className="flex gap-2">
                        <Button variant="outline" onClick={() => setShowForgotPassword(false)} className="flex-1">Cancel</Button>
                        <Button
                          data-testid="send-reset-btn"
                          className="flex-1 bg-[#EB5A7E] hover:bg-[#d64566] text-white"
                          disabled={isSubmitting}
                          onClick={async () => {
                            if (!forgotEmail) { toast.error('Enter your email'); return; }
                            setIsSubmitting(true);
                            try {
                              await authAPI.forgotPassword(forgotEmail);
                              toast.success('Reset link sent! Check your email.');
                              setShowForgotPassword(false);
                              setForgotEmail('');
                            } catch (err) { toast.error(err.message); }
                            finally { setIsSubmitting(false); }
                          }}
                        >
                          {isSubmitting ? 'Sending...' : 'Send Reset Link'}
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                <div className="mt-6">
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <Separator />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-white px-2 text-gray-500">Or continue with</span>
                    </div>
                  </div>

                  <div className="mt-6">
                    <Button
                      type="button"
                      variant="outline"
                      data-testid="google-login"
                      className="w-full h-11"
                      onClick={handleGoogleLogin}
                    >
                      <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                      </svg>
                      Continue with Google
                    </Button>
                  </div>
                </div>
              </TabsContent>

              {/* Signup Tab */}
              <TabsContent value="signup">
                <form onSubmit={handleSignup} className="space-y-4">
                  <div>
                    <Label htmlFor="signup-name">Full Name</Label>
                    <div className="relative mt-1">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <Input
                        id="signup-name"
                        data-testid="signup-name"
                        type="text"
                        placeholder="John Doe"
                        className="pl-10"
                        value={signupData.name}
                        onChange={(e) => setSignupData({ ...signupData, name: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="signup-email">Email</Label>
                    <div className="relative mt-1">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <Input
                        id="signup-email"
                        data-testid="signup-email"
                        type="email"
                        placeholder="your@email.com"
                        className="pl-10"
                        value={signupData.email}
                        onChange={(e) => setSignupData({ ...signupData, email: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="signup-password">Password</Label>
                    <div className="relative mt-1">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <Input
                        id="signup-password"
                        data-testid="signup-password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Min. 6 characters"
                        className="pl-10 pr-10"
                        value={signupData.password}
                        onChange={(e) => setSignupData({ ...signupData, password: e.target.value })}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="signup-confirm-password">Confirm Password</Label>
                    <div className="relative mt-1">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <Input
                        id="signup-confirm-password"
                        data-testid="signup-confirm-password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Re-enter password"
                        className="pl-10"
                        value={signupData.confirmPassword}
                        onChange={(e) => setSignupData({ ...signupData, confirmPassword: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="text-xs text-gray-600">
                    <label className="flex items-start">
                      <input type="checkbox" className="mr-2 mt-1" required />
                      <span>
                        I agree to the{' '}
                        <a href="/terms" className="text-[#EB5A7E] hover:underline">Terms of Service</a>
                        {' '}and{' '}
                        <a href="/terms" className="text-[#EB5A7E] hover:underline">Privacy Policy</a>
                      </span>
                    </label>
                  </div>

                  <Button
                    type="submit"
                    data-testid="signup-submit"
                    disabled={isSubmitting}
                    className="w-full bg-gradient-to-r from-[#EB5A7E] to-[#F5A623] hover:from-[#d64566] hover:to-[#e09316] text-white h-11"
                  >
                    {isSubmitting ? 'Creating account...' : 'Create Account'}
                  </Button>
                </form>

                <div className="mt-6">
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <Separator />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-white px-2 text-gray-500">Or sign up with</span>
                    </div>
                  </div>

                  <div className="mt-6">
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full h-11"
                      onClick={handleGoogleLogin}
                    >
                      <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                      </svg>
                      Sign up with Google
                    </Button>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Profile;
