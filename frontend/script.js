// script.js

// The link to your model provided by the user
const URL = "https://teachablemachine.withgoogle.com/models/Otr6RKtWif/";
    


// Global variables to hold the model, webcam, and label container
let model, webcam, labelContainer, maxPredictions;
let isInitialized = false;

// Wait for the button to be clicked to start the app
document.getElementById("start-button").addEventListener("click", init);



// Initialize the model and webcam
async function init() {
  // Prevent multiple initializations
  if (isInitialized) return;
//   above one checks the isInitialized flag. 
// If it's already true, the function immediately exits to prevent the model from being loaded and the webcam from starting multiple times.
  
// These lines construct the full URLs for the model's data and its associated metadata file by combining the base URL with the specific filenames.
const modelURL = URL + "model.json";
const metadataURL = URL + "metadata.json";

// Show a loading message
  document.getElementById("label-container").innerHTML = "<p>Loading model...</p>";

//  This is a try block for error handling. 
// It uses await to pause the function until the model has been completely loaded. Once loaded, it stores the model and gets the number of classes (--,--) it was trained on.
  try {
    // Load the model
    model = await tmImage.load(modelURL, metadataURL);
    maxPredictions = model.getTotalClasses();

    // Convenience function to setup a webcam
    const flip = true; // whether to flip the webcam
    webcam = new tmImage.Webcam(400, 300, flip); // width, height, flip
    await webcam.setup(); // request access to the webcam
    await webcam.play();

    // Append elements to the DOM
    // dynamically adds the webcam's video canvas to the webcam-container div.
    // It also creates a separate div for each prediction class (e.g., one for "first" and one for "second class") inside the label-container.
    document.getElementById("webcam-container").appendChild(webcam.canvas);
    labelContainer = document.getElementById("label-container");
    for (let i = 0; i < maxPredictions; i++) {
      labelContainer.appendChild(document.createElement("div"));
    }
    


    // Hide the start button and start the prediction loop
    document.getElementById("start-button").style.display = "none";
    isInitialized = true;
    window.requestAnimationFrame(loop);
    console.log("Model and webcam initialized successfully.");

  } catch (error) {
    console.error("Error during initialization:", error);
    document.getElementById("label-container").innerHTML = `<p class="text-red-500">Error: Could not start the app. Please ensure you've given webcam permission.</p>`;
  }
}

// Prediction loop
async function loop() {
  if (webcam && isInitialized) {
    webcam.update(); // update the webcam frame
    await predict();
    window.requestAnimationFrame(loop);
  }
}

// Run the image through the model and update the UI
async function predict() {
  try {
    const prediction = await model.predict(webcam.canvas);
    let predictionHtml = "";
    for (let i = 0; i < maxPredictions; i++) {
      const classPrediction = prediction[i].className + ": " + prediction[i].probability.toFixed(2);
      
      // Apply a highlight to the most confident prediction
      const textColor = (prediction[i].probability > 0.7) ? "text-indigo-600 font-bold" : "text-gray-500";
      
      predictionHtml += `<div class="${textColor}">${classPrediction}</div>`;
    }
    labelContainer.innerHTML = predictionHtml;
  } catch (error) {
    console.error("Error during prediction:", error);
  }
}

// predict() function is where the actual classification happens.

// await model.predict(webcam.canvas): 
// This line takes the current frame from the webcam's canvas, feeds it to your Teachable Machine model,
//  and waits for the prediction results.

// The for loop then iterates through each class, formatting the class name and its probability.

// An inline conditional statement (prediction[i].probability > 0.7 ? ... : ...) checks if the confidence is high. 
// If it is, a Tailwind class is added to make the text bolder and a different color, highlighting the most likely prediction.


// Finally, labelContainer.innerHTML = predictionHtml; updates the UI with the formatted prediction results.