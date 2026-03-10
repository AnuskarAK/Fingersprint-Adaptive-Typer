
const runTest = async () => {
    try {
        const dummyHistory = [
            { expectedChar: 't', typedChar: 't', isCorrect: true, finger: 'leftIndex', delayMs: 120 },
            { expectedChar: 'h', typedChar: 'h', isCorrect: true, finger: 'rightIndex', delayMs: 85 },
            { expectedChar: 'e', typedChar: 'w', isCorrect: false, finger: 'leftMiddle', delayMs: 150 }
        ];

        console.log("Sending mock session to localhost:5000...");
        
        const res = await fetch('http://localhost:5000/api/v1/analytics/session', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ keystrokeHistory: dummyHistory })
        });
        
        const data = await res.json();
        console.log("Response:", data);
    } catch (error) {
        console.error("Test failed:");
        if (error.response) {
            console.error(error.response.data);
        } else {
            console.error(error.message);
        }
    }
};

runTest();
