// This is a small program. There are only two sections. This first section is what runs
// as soon as the page loads.
$(document).ready(function () {
  render($("#display"), image);
  $("#apply").on("click", applyAndRender);
  $("#reset").on("click", resetAndRender);
});

/////////////////////////////////////////////////////////
//////// event handler functions are below here /////////
/////////////////////////////////////////////////////////

// this function resets the image to its original value; do not change this function
function resetAndRender() {
  reset();
  render($("#display"), image);
}

// this function applies the filters to the image and is where you should call
// all of your apply functions
function applyAndRender() {
  applyFilter(reddify);
  applyFilterNoBackground(decreaseBlue);
  applyFilter(increaseGreenByBlue);
  applyFilterNoBackground(reddify);

  // do not change the below line of code
  render($("#display"), image);
}

/////////////////////////////////////////////////////////
// "apply" and "filter" functions should go below here //
/////////////////////////////////////////////////////////

function applyFilter(filterFunction) {
  const sourceImage = image.map((row) => row.slice());

  for (var row = 0; row < image.length; row++) {
    for (var col = 0; col < image[row].length; col++) {
      const pixelArray = rgbStringToArray(image[row][col]);
      filterFunction(pixelArray, row, col, sourceImage);
      image[row][col] = rgbArrayToString(pixelArray);
    }
  }
}

function applyFilterNoBackground(filterFunction) {
  const backgroundColor = image[0][0];
  const sourceImage = image.map((row) => row.slice());

  for (var row = 0; row < image.length; row++) {
    for (var col = 0; col < image[row].length; col++) {
      if (image[row][col] !== backgroundColor) {
        const pixelArray = rgbStringToArray(image[row][col]);
        filterFunction(pixelArray, row, col, sourceImage);
        image[row][col] = rgbArrayToString(pixelArray);
      }
    }
  }
}

function keepInBounds(value) {
  return value < 0 ? 0 : value > 255 ? 255 : value;
}

function reddify(pixelArray) {
  pixelArray[RED] = 200;
}

function decreaseBlue(pixelArray) {
  pixelArray[BLUE] = keepInBounds(pixelArray[BLUE] - 50);
}

function increaseGreenByBlue(pixelArray) {
  pixelArray[GREEN] = keepInBounds(pixelArray[GREEN] + pixelArray[BLUE]);
}

// Optional challenge filters
function grayscale(pixelArray) {
  const average = Math.round(
    (pixelArray[RED] + pixelArray[GREEN] + pixelArray[BLUE]) / 3
  );
  pixelArray[RED] = average;
  pixelArray[GREEN] = average;
  pixelArray[BLUE] = average;
}

function invert(pixelArray) {
  pixelArray[RED] = 255 - pixelArray[RED];
  pixelArray[GREEN] = 255 - pixelArray[GREEN];
  pixelArray[BLUE] = 255 - pixelArray[BLUE];
}

function neighborhoodAverage(pixelArray, row, col, sourceImage) {
  const totals = [0, 0, 0];
  var pixelCount = 0;

  for (var neighborRow = Math.max(0, row - 1);
    neighborRow <= Math.min(sourceImage.length - 1, row + 1);
    neighborRow++) {
    for (var neighborCol = Math.max(0, col - 1);
      neighborCol <= Math.min(sourceImage[neighborRow].length - 1, col + 1);
      neighborCol++) {
      const neighbor = rgbStringToArray(sourceImage[neighborRow][neighborCol]);
      totals[RED] += neighbor[RED];
      totals[GREEN] += neighbor[GREEN];
      totals[BLUE] += neighbor[BLUE];
      pixelCount++;
    }
  }

  pixelArray[RED] = Math.round(totals[RED] / pixelCount);
  pixelArray[GREEN] = Math.round(totals[GREEN] / pixelCount);
  pixelArray[BLUE] = Math.round(totals[BLUE] / pixelCount);
}

function smudge(pixelArray, row, col, sourceImage) {
  const neighbors = [sourceImage[row][col]];
  if (col + 1 < sourceImage[row].length) {
    neighbors.push(sourceImage[row][col + 1]);
  }
  if (row + 1 < sourceImage.length && col < sourceImage[row + 1].length) {
    neighbors.push(sourceImage[row + 1][col]);
  }

  const totals = [0, 0, 0];
  for (const neighborPixel of neighbors) {
    const neighbor = rgbStringToArray(neighborPixel);
    totals[RED] += neighbor[RED];
    totals[GREEN] += neighbor[GREEN];
    totals[BLUE] += neighbor[BLUE];
  }

  pixelArray[RED] = Math.round(totals[RED] / neighbors.length);
  pixelArray[GREEN] = Math.round(totals[GREEN] / neighbors.length);
  pixelArray[BLUE] = Math.round(totals[BLUE] / neighbors.length);
}

function blur(pixelArray, row, col, sourceImage) {
  neighborhoodAverage(pixelArray, row, col, sourceImage);
}
