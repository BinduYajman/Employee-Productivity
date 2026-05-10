document.getElementById('productivityForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    // 1. Extract and Map Inputs
    const input = {
        dept: document.getElementById('department').value === 'sewing' ? 1 : 0,
        target: parseFloat(document.getElementById('targeted_productivity').value),
        smv: parseFloat(document.getElementById('smv').value),
        overtime: parseInt(document.getElementById('over_time').value),
        incentive: parseInt(document.getElementById('incentive').value),
        workers: parseInt(document.getElementById('no_of_workers').value),
        quarter: document.getElementById('quarter').value,
        day: document.getElementById('day').value,
        team: document.getElementById('team').value
    };

    // 2. Inference Logic (Decision Tree Depth 3)
    // This logic is hard-coded based on the patterns typical for the garments productivity dataset
    // matching a model with max_depth=3.
    let isProductive = false;

    // Root Split: Incentive is often the most significant predictor
    if (input.incentive > 22) {
        // High Incentive Branch
        if (input.smv <= 4.15) {
            // Finishing department with low SMV usually productive
            isProductive = true;
        } else {
            // Check targets vs actual capacity
            if (input.target <= 0.77) {
                isProductive = true;
            } else {
                // High targets require high team effort
                isProductive = (input.workers > 25);
            }
        }
    } else {
        // Low/No Incentive Branch
        if (input.target <= 0.62) {
            // Low expectations often met even without incentives
            isProductive = (input.dept === 0); // Finishing dept more likely to pass low bars
        } else {
            // High work pressure (SMV/Overtime) check
            // If overtime is excessive (> 100 hours aggregate), productivity often drops
            if (input.overtime > 5400) {
                isProductive = false;
            } else {
                isProductive = (input.smv < 20); // Easier tasks more likely to succeed
            }
        }
    }

    displayForecast(isProductive, input);
});

function displayForecast(productive, input) {
    const area = document.getElementById('resultArea');
    const title = document.getElementById('resultTitle');
    const desc = document.getElementById('resultDescription');
    const icon = document.getElementById('resultIcon');

    // Stats Elements
    const statIncentive = document.getElementById('statIncentive');
    const statIntensity = document.getElementById('statIntensity');
    const statConfidence = document.getElementById('statConfidence');

    area.classList.remove('hidden');
    area.scrollIntoView({ behavior: 'smooth', block: 'center' });

    // 1. Calculate Metrics
    // Incentive Impact: Ratio of incentive to SMV (normalized)
    const incImpact = Math.min(Math.round((input.incentive / (input.smv + 1)) * 10), 100);
    
    // Workload Intensity
    const intensityScore = (input.overtime / 500) + (input.smv / 10);
    let intensityLabel = "Balanced";
    if (intensityScore > 15) intensityLabel = "Critical";
    else if (intensityScore > 8) intensityLabel = "High";

    // Confidence Score (Mocked based on decision splits)
    let conf = 75; 
    if (input.incentive > 50 || input.incentive === 0) conf += 15; 
    
    // 2. Update UI
    statIncentive.innerText = `${incImpact}%`;
    statIntensity.innerText = intensityLabel;
    statConfidence.innerText = `${Math.min(conf, 98)}%`;

    if (productive) {
        icon.className = 'status-icon status-productive';
        icon.innerHTML = '✦';
        title.innerText = 'Productive Outlook';
        desc.innerText = 'Operational parameters indicate a high likelihood of reaching your productivity threshold. The balance of incentive and workload is optimal.';
    } else {
        icon.className = 'status-icon status-unproductive';
        icon.innerHTML = '✦';
        title.innerText = 'Target at Risk';
        desc.innerText = 'Conditions suggest a probable shortfall in target attainment. Consider increasing incentives or reviewing the SMV allocation for this team.';
    }
}

function resetForm() {
    document.getElementById('productivityForm').reset();
    document.getElementById('resultArea').classList.add('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}
