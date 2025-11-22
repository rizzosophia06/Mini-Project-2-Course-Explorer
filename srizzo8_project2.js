// Variable def
let fileUpload = document.getElementById("userUpload"); // Updates when files are uploaded
let errorMessage = document.getElementById("error-lbl"); // Controls the error message
let form = document.getElementById("dropdowns"); // Controls content of the page's form
let courseList = document.getElementById("course-list"); // Controls content of the course list section
let courseExpand = document.getElementById("course-info"); // Controls content of the course information section
let courseInfo = []; // Holds JSON data

// COURSE CLASS =============================================================================================
class Course {
    constructor(id, title, department, level, credits, instructor, description, semester) {
        this.id = id; // Values default to N/A when they're not found
        this.title = title ?? "N/A";
        this.department = department ?? "N/A";
        this.level = level ?? "N/A";
        this.credits = credits ?? "N/A";
        this.instructor = instructor ?? "N/A";
        this.description = description ?? "N/A";
        this.semester = semester ?? "N/A";
    } // Constructor end
    expand() { // Returns the information of a course as html
        return `<h3>${this.title}</h3>` +
                 `<p><strong>ID:</strong> ${this.id}</p>` +
                 `<p><strong>Department:</strong> ${this.department}</p>` +
                 `<p><strong>Level:</strong> ${this.level}</p>` +
                 `<p><strong>Credits:</strong> ${this.credits}</p>` +
                 `<p><strong>Instructor:</strong> ${this.instructor}</p>` +
                 `<p><strong>Semester:</strong> ${this.semester}</p>` +
                 `<p>${this.description}</p>`;
    } // Method end
} // Class end

fileUpload.addEventListener("change", (event) => { // Executes when a file is uploaded
    form.innerHTML = "";
    
    // Variable def
    let file = event.target.files[0]; // Gets file
    let reader = new FileReader(); // Reader for files

    // Reset error message
    errorMessage.textContent = "";

    // Read and store JSON content
    reader.readAsText(file); // Reads JSON file

    reader.onload = function(e) { // Executes when a JSON file is read
        try {
            let rawData = JSON.parse(e.target.result); // Parse JSON text (turn into array of objects
            courseInfo = rawData.map (obj => new Course ( // Converts the raw data into a Course instance
                obj.id, obj.title, obj.department, obj.level, obj.credits, 
                obj.instructor, obj.description, obj.semester
            )) // Course info end
        } catch (err) { // If the JSON file doesn't have proper formatting
            errorMessage.textContent = "Invalid JSON file.";
            return;
        } // Try-catch end
        
        // Reset text content where necessary
        courseList.textContent = "";
        courseExpand.textContent = "";

        // Auto sort courseInfo alphabetically at file upload to line up with sort drop-down
        courseInfo.sort((a, b) => a.id.localeCompare(b.id));

        // See if all courses have an ID and are able to be displayed
        let hasIdParameter = courseInfo.every(obj => obj.id !== "N/A");
        if (!hasIdParameter) { errorMessage.textContent = "Invalid JSON file."; return; }

        if (errorMessage.textContent != "Invalid JSON file.") { // Only runs for valid JSON files
            // SORT AND FILTER SECTION CREATION =============================================================
            const filterGuide = { dep: "department", lvl: "level", crd: "credits", ins: "instructor" }; // Maps IDs to respective values

            function createDropdown(type, lblContent) { // Creates dropdown menus for each filter
                // Variable creation and definition
                let newLabel = document.createElement("label"); // Creates a new label
                newLabel.textContent = " " + lblContent + ": ";
                let newSelect = document.createElement("select"); // Creates a new dropdown menu
                newSelect.id = type; // Makes identifying filter easier when functionality is added

                // All option included in each filter
                let allOption = document.createElement("option");
                allOption.value = "all";
                allOption.textContent = "All";
                newSelect.appendChild(allOption); // Adds all to the new dropdown

                // Collect unique non-N/A options of given filter
                let unique = [...new Set(courseInfo.map(obj =>
                    obj[filterGuide[type]]).filter(ect => ect != "N/A"))]; // Filters out any N/As
                unique.sort(); // Sorts the unique values to make them more user-friendly

                // Aborts creating the dropdown if no unique values are found
                if (unique.length == 0) { return; }

                // Add unique options to the dropdown
                unique.forEach(uniqueVal => { // For each value in unique
                    let newOption = document.createElement("option");
                    newOption.value = uniqueVal;
                    newOption.textContent = uniqueVal;
                    newSelect.appendChild(newOption);
                }) // Loop end

                // Add the new dropdown to the webpage!
                form.appendChild(newLabel);
                form.appendChild(newSelect);
            } // Function end


            // Create dropdowns
            createDropdown('dep', 'Department');
            createDropdown('lvl', 'Level');
            createDropdown('crd', 'Credits');
            createDropdown('ins', 'Instructor');

            // SORT -----------------------------------------------------------------------------------------
            // Checks if there are any unique titles / semesters to decide wether or not to make a sort function
            let hasTitParameter = new Set(courseInfo.map(obj => obj.title)); // Only takes unique vals
            let hasSemParameter = new Set(courseInfo.map(obj => obj.semester));

            // Create sort menu accordingly
            let srtSelect = document.createElement("select");
            let srtLabel = document.createElement("label");
            srtLabel.textContent = " Sort By: ";

            // Creates options for ascending and descending order, ID (will always have ID)
                let newOption1 = document.createElement("option");
                let newOption2 = document.createElement("option");
                newOption1.value = "idaz";
                newOption1.textContent = "ID (A-Z)";
                srtSelect.appendChild(newOption1);
                newOption2.value = "idza";
                newOption2.textContent = "ID (Z-A)";
                srtSelect.appendChild(newOption2);

            if (hasTitParameter.size > 1) { // Creates options for ascending and descending order, Title
                let newOption1 = document.createElement("option");
                let newOption2 = document.createElement("option");
                newOption1.value = "titaz";
                newOption1.textContent = "Title (A-Z)";
                srtSelect.appendChild(newOption1);
                newOption2.value = "titza";
                newOption2.textContent = "Title (Z-A)";
                srtSelect.appendChild(newOption2);
            } // If end
            if (hasSemParameter.size > 1) { // Creates options for ascending and descending order, Semester
                let newOption1 = document.createElement("option");
                let newOption2 = document.createElement("option");
                newOption1.value = "seme";
                newOption1.textContent = "Semester (Earliest first)";
                srtSelect.appendChild(newOption1);
                newOption2.value = "seml";
                newOption2.textContent = "Semester (Latest first)";
                srtSelect.appendChild(newOption2);
            } // If end
            // Add sort dropdown to the page
            form.appendChild(srtLabel);
            form.appendChild(srtSelect);

            // SORT AND FILTER FUNCTIONALITY ================================================================
            form.addEventListener("change", updateCourseList); // Adds an event listener that calls the function below
            function updateCourseList() { // Every time a drop down value is changed
                // FILTER -----------------------------------------------------------------------------------
                let filteredContent = courseInfo.slice(); // Holds filtered content
                let filterSelections = form.querySelectorAll("select"); // Makes array of all present filters
                const filters = { dep: "department", lvl: "level", crd: "credits", ins: "instructor" }; // Maps IDs to respective values

                for (let f of filterSelections) {
                    if (filters[f.id] && f.value !== "all") { // When the all selection is not applied
                        filteredContent = filteredContent.filter(obj => obj[filters[f.id]] == f.value); // Filters out unwanted elements
                    } // If end
                } // For end

                // SORT -------------------------------------------------------------------------------------
                // Sort options are predetermined so a simple switch can be used
                const seasonOrder = { "Spring": 1, "Summer": 2, "Fall": 3, "Winter": 4 }; // Sets priority for seasons
                switch(filterSelections[filterSelections.length - 1].value) { // Looks at last dropdown (always sort)
                    case "idaz": // Sort IDs alphabetically
                        filteredContent.sort((a,b) => a.id.localeCompare(b.id));
                        break;
                    case "idza": // Sort IDs backwards
                        filteredContent.sort((a,b) => b.id.localeCompare(a.id));
                        break;
                    case "titaz": // Sort by title alphabetically
                        filteredContent.sort((a,b) => a.title.localeCompare(b.title));
                        break;
                    case "titza": // Sort by title backwards
                        filteredContent.sort((a,b) => b.title.localeCompare(a.title));
                        break;
                    case "seme": // Sort by semester, earliest to latest
                        filteredContent.sort((a,b) => { // Sorts data
                            let dateA = a.semester.split(" "); // Splits dates into a season and year
                            let dateB = b.semester.split(" ");
                            if (dateA[1] !== dateB[1]) {return dateA[1] - dateB[1];} // Sorts by year first
                            return seasonOrder[dateA[0]] - seasonOrder[dateB[0]]; // Sorts by season otherwise
                        }) // Sort end
                        break;
                    case "seml": // Sort by semester, latest to earliest
                        filteredContent.sort((a,b) => { // Sorts data
                            let dateA = a.semester.split(" "); // Splits dates into a season and year
                            let dateB = b.semester.split(" ");
                            if (dateA[1] !== dateB[1]) {return dateB[1] - dateA[1];} // Sorts by year first
                            return seasonOrder[dateB[0]] - seasonOrder[dateA[0]]; // Sorts by season otherwise
                        }) // Sort end
                        break;
                } // Switch end
                
                courseList.textContent = ""; // Reset list content

                // Display filtered list of courses
                for (let i of filteredContent) {
                    let newCourse = document.createElement("li");
                    newCourse.classList.add("course-list"); // Makes sure style tags work correctly
                    newCourse.textContent = i.id;
                    newCourse.addEventListener("click", () => { // When clicked, show expanded version on right
                        showExpandedCourse(i);
                    }); // Event end
                    courseList.appendChild(newCourse); // Add to course list
                } // For end

            } // Function end

            // COURSES AND INFO SECTION CREATION ============================================================
            // Set course information to default message
            courseExpand.textContent = "Click on a course code to display its information here."
            
            // Display list of all courses by ID
            for (let i of courseInfo) {
                let newCourse = document.createElement("li");
                newCourse.classList.add("course-list"); // Makes sure style tags work correctly
                newCourse.textContent = i.id;
                newCourse.addEventListener("click", () => { // When clicked, show expanded version on right
                    showExpandedCourse(i);
                }); // Event end
                courseList.appendChild(newCourse); // Add to course list
            } // For end

            // Define showExpandedCourse function
            function showExpandedCourse(courseInput) { // When a course title is clicked on
                courseExpand.innerHTML = courseInput.expand();
            } // Function end

        } // If end

    } // Reader end

}) // Event listener end