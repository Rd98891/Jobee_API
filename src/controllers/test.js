import readLineSync from "readline-sync";
const inputRange = readLineSync.question("Enter a range of numbers: ");

function fizzBuzz(n) {
    if(n % 3 === 0 && n % 5 === 0){
        console.log("FizzBuzz");
    } else if (n % 3 === 0) {
        console.log("Fizz");
    } else if (n % 5 === 0) {
        console.log("Buzz");
    } else {
        console.log(n);
        
    }

}

function main() {
    const n = Number(inputRange)
    console.log(n, typeof n);
    
    for (let i = 1; i<=n; i++) {
        fizzBuzz(i);
    }
}

main();