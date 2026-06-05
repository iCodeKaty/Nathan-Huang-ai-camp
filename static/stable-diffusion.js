import {contentFilterText, toBase64, uploadFile, downloadableLink} from "./content-filter.js";
import { hugging_face_key } from "./keys.js";

const submitButton = document.querySelector(".submit-btn"); 
const downloadButton = document.querySelector(".download-btn");
const downloadLink = document.querySelector(".download-link");
const imageFrame = document.querySelector(".image-frame"); 
const entry = document.querySelector(".image-gen-entry");
const displayH1 = document.createElement('h1'); 

export let inputDisplay;

// 1. Updated query function with the new URL and JSON parsing
async function query(data) {
	const response = await fetch(
		"https://router.huggingface.co/nscale/v1/images/generations",
		{
			headers: { 
				Authorization: `Bearer ${hugging_face_key}`, // Kept your existing key import
				"Content-Type": "application/json"
			},
			method: "POST",
			body: JSON.stringify(data),
		}
	);
	
	// Changed to .json() to properly handle the "b64_json" format request
	const result = await response.json(); 
	return result;
}

downloadButton.addEventListener('click', () => {
	if(imageFrame.hasChildNodes() == true && downloadableLink != null)
	{
		downloadLink.href = downloadableLink;
		downloadLink.download = "image.png";
	}
})

submitButton.addEventListener('click', () =>{
	if(imageFrame.hasChildNodes() == true){
		imageFrame.removeChild(...imageFrame.children); 
	}
	submitClicked(); 
});

async function submitClicked(){
	const input = entry.value;
	if(input != ""){
		inputDisplay = input;
		let contentValue = await contentFilterText(input);
		
		if(contentValue == 1){
			const img = document.createElement('img'); 
			img.classList.add('image-frame-loading'); 
			img.src = "../../static/asset/image-loading.gif"; 
			imageFrame.appendChild(img); 
			
			// 2. Updated payload to include prompt, model, and response_format
			query({
				response_format: "b64_json",
				prompt: input,
				model: "stabilityai/stable-diffusion-xl-base-1.0"
			}).then(async (response) => {

				// 3. Extract the base64 string directly from the JSON response
				// (Prepend the data URL scheme to mimic what FileReader does in toBase64)
				let base64 = `data:image/jpeg;base64,${response.data[0].b64_json}`;
				
				uploadFile(base64).then((url) => {

					img.classList.remove('image-frame-loading')
					img.classList.add('image-frame-image')

					img.src = url
					
					if(url != "../../static/asset/bam.svg"){
						display_input(input)
					}

				})

			}).catch(error => {
				console.error("Error generating image:", error);
				entry.placeholder = "Error generating image.";
			});
			
			entry.value = "";
			entry.placeholder = "Type something in..."
		}else{
			if(contentValue == 0){
				entry.value = "";
				entry.placeholder = "Please be appropriate!"; 
				inputDisplay = "Please be appropriate!"
			}else{
				entry.value = "";
				entry.placeholder = "There has been an error.";
				inputDisplay = "There has been an error." 
			}
		}
		display_input("");
	}
}

export function display_input(input){
	displayH1.textContent = input;
	imageFrame.appendChild(displayH1);
}