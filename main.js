//Menu buttons
const NavBtns = document.querySelectorAll(".navBtn");
const OuterSnapGrid = document.getElementById("windowSnapGrid");
const snapGridSubBoxes = document.querySelectorAll("#windowSnapGrid div");
const OuterhighlightSnap = document.getElementById("windowSnapHighlights");
const highlightSnap = document.querySelector("#windowSnapHighlights div");
const windowContainer = document.getElementById("windowContainer");

NavBtns.forEach(btn => {
    let buttonType = btn.getAttribute("data-tip");

    btn.addEventListener("dragstart", (ev) => {
        ev.dataTransfer.setData("windowType",buttonType);

        OuterSnapGrid.classList.add("active");
        OuterhighlightSnap.classList.add("active");
    });
    btn.addEventListener("dragend", () => {
        OuterSnapGrid.classList.remove("active");
        OuterhighlightSnap.classList.remove("active");
    });

    btn.addEventListener("click",(ev) => {
        swapWindow(buttonType);
    });

});

const highlightSpans = {
    TopLeft: {col: "1", row: "1", blocks: ["TopLeft","TopCenter","CenterLeft","CenterCenter"]},
    TopCenter: {col: "1 / span 2", row: "1", blocks: ["TopLeft","TopCenter","TopRight","CenterLeft","CenterCenter","CenterRight"]},
    TopRight: {col: "2", row: "1", blocks: ["TopRight","TopCenter","CenterRight","CenterCenter"]},
    CenterLeft: {col: "1", row: "1 / span 2", blocks: ["CenterLeft","CenterCenter","TopLeft","BottomLeft","TopCenter","BottomCenter"]},
    CenterCenter: {col: "1 / span 2", row: "1 / span 2", blocks: ["TopLeft","TopCenter","TopRight","CenterLeft","CenterCenter","CenterRight","BottomLeft","BottomCenter","BottomRight"]},
    CenterRight: {col: "2", row: "1 / span 2", blocks: ["CenterCenter","CenterRight","TopRight","BottomRight","TopCenter","BottomCenter"]},
    BottomLeft: {col: "1", row: "2", blocks: ["BottomLeft","BottomCenter","CenterLeft","CenterCenter"]},
    BottomCenter: {col: "1 / span 2", row: "2", blocks: ["BottomLeft","BottomCenter","BottomRight","CenterLeft","CenterCenter","CenterRight"]},
    BottomRight: {col: "2", row: "2", blocks: ["BottomRight","BottomCenter","CenterRight","CenterCenter"]},
};

snapGridSubBoxes.forEach(snapBox => {
    let locationCode = snapBox.getAttribute("data-location");
    let highlightLocation = highlightSpans[locationCode];

    snapBox.addEventListener("dragover", (evv) => {
        
        //workout if this box is already filled
        let blockedLocations = new Array();
        let currentWindows = windowContainer.querySelectorAll(".window");
        currentWindows.forEach(window => {
            let windowLocation = window.getAttribute("data-location");
            let windowLocationCode = highlightSpans[windowLocation];

            blockedLocations.push(...windowLocationCode.blocks);
        });
        let isBocked = blockedLocations.indexOf(locationCode);
        let allowDrop = isBocked == -1 ? true : false;
        
        if(allowDrop) {
            evv.preventDefault();
            highlightSnap.style.gridRow = highlightLocation.row;
            highlightSnap.style.gridColumn = highlightLocation.col;
            highlightSnap.classList.add("dragOver");
        }
    });
    snapBox.addEventListener("dragleave", (evv) => {
        highlightSnap.classList.remove("dragOver");
    });

    snapBox.addEventListener("drop", (evv) => {

        let windowType = evv.dataTransfer.getData("windowType");
        let window = createWindow(windowType, locationCode);
        setWindowGrid(window,highlightLocation);  
        
        highlightSnap.classList.remove("dragOver");
    });

});

function createWindow(windowType, windowLocation) {
    let windowId = uuidv4();

    let windowHeader = document.createElement("div");
    windowHeader.classList.add("windowHeader");

    let windowTitle = document.createElement("span");
    windowTitle.innerText = windowType;

    let windowEnvSwitcher = document.createElement("div");
    windowEnvSwitcher.classList.add("envSwitch");

    let devSwitcher = document.createElement("label");
    let devRadio = document.createElement('input');
    devRadio.type = "radio";
    devRadio.name = `env_${windowId}`;
    devRadio.value = "dev";
    devRadio.checked = true;

    let devSpan = document.createElement('span');
    devSpan.textContent = "DEV"

    devSwitcher.appendChild(devRadio);
    devSwitcher.appendChild(devSpan);

    windowEnvSwitcher.appendChild(devSwitcher);

    let liveSwitcher = document.createElement("label");
    let liveRadio = document.createElement('input');
    liveRadio.type = "radio";
    liveRadio.name = `env_${windowId}`;
    liveRadio.value = "live";
    liveRadio.checked = false;

    let liveSpan = document.createElement('span');
    liveSpan.textContent = "LIVE"

    liveSwitcher.appendChild(liveRadio);
    liveSwitcher.appendChild(liveSpan);

    windowEnvSwitcher.appendChild(liveSwitcher);


    let windowCloseBtn = document.createElement("button");
    windowCloseBtn.classList.add("closeBtn");
    windowCloseBtn.addEventListener("click",() => {
        
        windowOuter.remove();
    });

    windowHeader.appendChild(windowTitle);
    windowHeader.appendChild(windowEnvSwitcher);
    windowHeader.appendChild(windowCloseBtn);

    let windowContent = document.createElement("div");
    windowContent.classList.add("windowContent");

    let windowOuter = document.createElement("div");
    windowOuter.id = `window_${windowId}`;
    windowOuter.setAttribute("data-location",windowLocation);
    windowOuter.classList.add("window");

    windowOuter.appendChild(windowHeader);
    windowOuter.appendChild(windowContent);

    windowContainer.appendChild(windowOuter);

    return windowOuter;
}

function setWindowGrid(window, gridLocation){
    window.style.gridRow = gridLocation.row;
    window.style.gridColumn = gridLocation.col;
}

function swapWindow(windowType){
    //Remove all current windows
    const openWindows = document.querySelectorAll("#windowContainer .window");
    openWindows.forEach(window => {window.remove();});
    //Add new window
    let window = createWindow(windowType);
    setWindowGrid(window,highlightSpans.CenterCenter);
}

function uuidv4() {
    return "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c =>
      (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16)
    );
}