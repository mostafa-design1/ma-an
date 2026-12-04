<?php
session_start();

// CSRF Protection
if (empty($_SESSION['csrf_token'])) {
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
}

$errors = [];
$email = '';
$success = false;

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['login'])) {

    // 1. Check CSRF
    if (!isset($_POST['csrf_token']) || $_POST['csrf_token'] !== $_SESSION['csrf_token']) {
        $errors[] = 'Invalid request. Please try again.';
    } else {
        $email = trim($_POST['email'] ?? '');
        $password = $_POST['password'] ?? '';

        // 2. Validation
        if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $errors[] = 'Please enter a valid email address.';
        }
        if (empty($password) || strlen($password) < 6) {
            $errors[] = 'Password must be at least 6 characters.';
        }

        // 3. If no errors - Check in Database
        if (empty($errors)) {
            // هنا هتحط كود الداتا بيز بتاعك
            // Example:
            // $stmt = $con->prepare("SELECT * FROM users WHERE email = ?");
            // $stmt->bind_param("s", $email);
            // $stmt->execute();
            // ... check password_verify ...

            // For demo - لو الايميل والباسورد صح
            if ($email === 'test@maan.com' && $password === '123456') {
                $_SESSION['user_email'] = $email;
                $success = true;
                // header('Location: dashboard.php'); exit;
            } else {
                $errors[] = 'Invalid email or password.';
            }
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Login - Ma'an Academy</title>
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
<style>
  *{margin:0;padding:0;box-sizing:border-box;font-family:'Segoe UI',sans-serif}
  body{
    min-height:100vh;
    background: linear-gradient(135deg, #2abcc2 0%, #173234 100%);
    display:flex; align-items:center; justify-content:center;
    padding:20px;
  }
  .card{
    background:#F4F6F6;
    width:100%; max-width:420px;
    padding:35px 30px;
    border-radius:20px;
    box-shadow:0 20px 50px rgba(0,0,0,.3);
    text-align:center;
  }
  /* اللوجو مربع مش دايرة */
  .logo{
    width:180px;
    height:auto;
    border-radius:12px;
    margin-bottom:15px;
    object-fit:contain;
  }
  h2{ color:#C7919B; font-size:28px; }
  .sub{ color:#777; font-size:14px; margin:5px 0 25px; }

  .input-box{
    display:flex; align-items:center; gap:10px;
    background:#fff; border-radius:10px;
    padding:12px 15px; margin-bottom:12px;
    border:2px solid transparent;
    box-shadow:0 1px 3px rgba(0,0,0,.1);
    transition:.2s;
  }
  .input-box:focus-within{ border-color:#C7919B; }
  .input-box.error{ border-color:#e74c3c; }
  .input-box i{ color:#C7919B; }
  .input-box input{
    border:none; outline:none; width:100%;
    font-size:15px; background:transparent;
  }
  .toggle-pass{ cursor:pointer; color:#999 !important; }

  .error-msg{
    color:#e74c3c; font-size:13px; text-align:left;
    margin:-5px 0 10px 5px; display:none;
  }
  .row{ display:flex; justify-content:space-between; align-items:center; font-size:13px; margin:5px 0 20px; color:#666; }
  .row a{ color:#C7919B; text-decoration:none; font-weight:600; }

  .btn{
    width:100%; padding:13px; border:none; border-radius:25px;
    background:#C7919B; color:#fff; font-size:16px; font-weight:700;
    cursor:pointer; transition:.2s;
  }
  .btn:hover{ background:#b57d88; transform:translateY(-1px); }
  .btn:disabled{ opacity:.6; cursor:not-allowed; transform:none; }

  .divider{ display:flex; align-items:center; gap:10px; margin:22px 0; color:#999; font-size:13px; }
  .divider::before, .divider::after{ content:''; flex:1; height:1px; background:#ddd; }

  .google-btn{
    width:100%; padding:12px; background:#fff; border:1px solid #ddd;
    border-radius:10px; display:flex; align-items:center; justify-content:center; gap:10px;
    font-weight:600; cursor:pointer; transition:.2s; text-decoration:none; color:#333;
  }
  .google-btn:hover{ box-shadow:0 2px 10px rgba(0,0,0,.1); }
  .google-btn img{ width:20px; }

  .signup{ margin-top:20px; font-size:14px; color:#666; }
  .signup a{ color:#C7919B; font-weight:700; text-decoration:none; }

  .alert-error{
    background:#f8d7da; color:#721c24;
    padding:12px; border-radius:10px; margin-bottom:15px; font-size:14px;
  }
  .alert-success{
    background:#d4edda; color:#155724;
    padding:12px; border-radius:10px; margin-bottom:15px; font-size:14px;
  }
</style>
</head>
<body>

<div class="card">
  <img src="images/maanLogo2.png" class="logo" alt="Ma'an Academy">
  <h2>Welcome</h2>
  <p class="sub">Sign In to Ma'an Academy</p>

  <?php if (!empty($errors)): ?>
    <div class="alert-error">
      <?php foreach($errors as $e): ?>
        <?php echo htmlspecialchars($e, ENT_QUOTES, 'UTF-8'); ?><br>
      <?php endforeach; ?>
    </div>
  <?php endif; ?>

  <?php if ($success): ?>
    <div class="alert-success">Login successful! Welcome back to Ma'an Academy.</div>
  <?php endif; ?>

  <form id="loginForm" method="POST" action="" novalidate>
    <input type="hidden" name="csrf_token" value="<?php echo htmlspecialchars($_SESSION['csrf_token'], ENT_QUOTES, 'UTF-8'); ?>">

    <div class="input-box" id="emailBox">
      <i class="fas fa-user"></i>
      <input type="email" id="email" name="email" placeholder="Email Address" autocomplete="email" value="<?php echo htmlspecialchars($email, ENT_QUOTES, 'UTF-8'); ?>">
    </div>
    <p class="error-msg" id="emailError">Please enter a valid email address</p>

    <div class="input-box" id="passBox">
      <i class="fas fa-lock"></i>
      <input type="password" id="password" name="password" placeholder="Password" autocomplete="current-password">
      <i class="fas fa-eye toggle-pass" id="togglePass"></i>
    </div>
    <p class="error-msg" id="passError">Password must be at least 6 characters</p>

    <div class="row">
      <label><input type="checkbox" name="remember"> Remember me</label>
      <a href="forgot-password.php">Forgot password?</a>
    </div>

    <button type="submit" name="login" class="btn" id="loginBtn">Sign In</button>
  </form>

  <div class="divider"><span>OR</span></div>

  <a href="google-login.php" class="google-btn">
    <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google">
    Continue with Google
  </a>

  <p class="signup">Don't have an account? <a href="signup-user.php">Sign up now</a></p>
</div>

<script>
  const form = document.getElementById('loginForm');
  const email = document.getElementById('email');
  const password = document.getElementById('password');
  const emailBox = document.getElementById('emailBox');
  const passBox = document.getElementById('passBox');
  const emailError = document.getElementById('emailError');
  const passError = document.getElementById('passError');

  document.getElementById('togglePass').addEventListener('click', function(){
    const isPass = password.type === 'password';
    password.type = isPass ? 'text' : 'password';
    this.classList.toggle('fa-eye');
    this.classList.toggle('fa-eye-slash');
  });

  form.addEventListener('submit', function(e){
    let isValid = true;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if(!emailPattern.test(email.value.trim())){
      emailBox.classList.add('error');
      emailError.style.display = 'block';
      isValid = false;
    } else {
      emailBox.classList.remove('error');
      emailError.style.display = 'none';
    }

    if(password.value.trim().length < 6){
      passBox.classList.add('error');
      passError.style.display = 'block';
      isValid = false;
    } else {
      passBox.classList.remove('error');
      passError.style.display = 'none';
    }

    if(!isValid) e.preventDefault();
  });

  email.addEventListener('input', () => { emailBox.classList.remove('error'); emailError.style.display='none'; });
  password.addEventListener('input', () => { passBox.classList.remove('error'); passError.style.display='none'; });
</script>

</body>
</html>