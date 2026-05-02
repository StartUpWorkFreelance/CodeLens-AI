function processData(input) {
  console.log("DEBUG: Processing starts"); // Error 1: Debug statement
  
  const secret_key = "12345-super-secret"; // Error 2: Hardcoded secret
  
  try {
    const result = eval(input); // Error 3: Dangerous eval()
    return result;
  } catch (e) {
    // Error 4: Empty catch block
  }
}
