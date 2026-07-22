/**
 * Smart School Portal - Core Production Enterprise Object Kernel Framework
 * Implements Class Models Architecture, State Sync Layers and Exception Protections.
 */

// ==========================================
// 1. DATA ENTITY MODEL DEFINITIONS (OOP)
// ==========================================
class AcademicResultRecord {
    constructor(roll, name, subjectMarks) {
        this.roll = String(roll).trim();
        this.name = String(name).trim();
        this.marks = {
            tamil: parseInt(subjectMarks.tamil) || 0,
            english: parseInt(subjectMarks.english) || 0,
            maths: parseInt(subjectMarks.maths) || 0,
            science: parseInt(subjectMarks.science) || 0,
            social: parseInt(subjectMarks.social) || 0
        };
        this.total = this.calculateTotal();
        this.average = this.calculateAverage();
        this.status = this.evaluatePassingStatus();
        this.grade = this.determineGradeScale();
    }

    calculateTotal() {
        return Object.values(this.marks).reduce((accumulator, currentScore) => accumulator + currentScore, 0);
    }

    calculateAverage() {
        return Math.round((this.total / 5) * 100) / 100;
    }

    evaluatePassingStatus() {
        // Institutional Constraint Criterion rule parameter: min 35 score per unit subject mapping
        return Object.values(this.marks).every(individualScore => individualScore >= 35) ? "PASS" : "FAIL";
    }

    determineGradeScale() {
        if (this.status === "FAIL") return "F";
        if (this.average >= 90) return "A+";
        if (this.average >= 80) return "A";
        if (this.average >= 60) return "B";
        return "C";
    }
}

class BroadcastNoticeRecord {
    constructor(title, category, description, isPinned) {
        this.id = 'ANNC_ID_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
        this.title = String(title).trim();
        this.category = String(category);
        this.desc = String(description).trim();
        this.pinned = Boolean(isPinned);
        this.date = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    }
}

// ==========================================
// 2. UNIFIED APPLICATION LOGIC CORE SYSTEM KERNEL
// ==========================================
const ApplicationKernel = (() => {
    // Private Memory Vault States mapping variables cache registers
    let _resultsDatabase = [];
    let _attendanceDatabase = [];
    let _noticesDatabase = [];

    // Static master dataset references parameters
    const _studentStaticRegistry = [
        { id: "STU_2026_001", name: "Anandharaj K" },
        { id: "STU_2026_002", name: "Dhivya Bharathi M" },
        { id: "STU_2026_003", name: "Hariharan S" },
        { id: "STU_2026_004", name: "Kavitha R" },
        { id: "STU_2026_005", name: "Mohamed Asif A" }
    ];

    // Core Cache Persistance Driver Systems Engines
    const _hydrateKernelCacheState = () => {
        try {
            const resultsRaw = localStorage.getItem('school_results_prod');
            const attendanceRaw = localStorage.getItem('school_attendance_prod');
            const noticesRaw = localStorage.getItem('school_notices_prod');

            _resultsDatabase = resultsRaw ? JSON.parse(resultsRaw).map(r => new AcademicResultRecord(r.roll, r.name, r.marks)) : [];
            _attendanceDatabase = attendanceRaw ? JSON.parse(attendanceRaw) : [];
            _noticesDatabase = noticesRaw ? JSON.parse(noticesRaw) : [];
        } catch (exception) {
            console.error("Critical Exception caught during execution state data hydration:", exception);
            _triggerNotificationToast("System failure executing local data cache synchronization pipeline.");
        }
    };

    const _commitKernelStateToStorage = () => {
        localStorage.setItem('school_results_prod', JSON.stringify(_resultsDatabase));
        localStorage.setItem('school_attendance_prod', JSON.stringify(_attendanceDatabase));
        localStorage.setItem('school_notices_prod', JSON.stringify(_noticesDatabase));
    };

    const _triggerNotificationToast = (messagePayloadString) => {
        const toastElementNode = document.getElementById('toastNotification');
        if (!toastElementNode) return;
        toastElementNode.innerText = messagePayloadString;
        toastElementNode.classList.add('show');
        setTimeout(() => { toastElementNode.classList.remove('show'); }, 3500);
    };

    // ==========================================
    // MODULE: WEEK 1 - RESULTS HANDLING LOGIC ENGINES
    // ==========================================
    const handleResultSubmission = () => {
        const nameInput = document.getElementById('resName')?.value;
        const rollInput = document.getElementById('resRoll')?.value;

        if (!nameInput || !rollInput) {
            return _triggerNotificationToast("Validation Error: Name and Registry Roll markers fields are mandatory parameters!");
        }

        // Integrity validation check map parameters: avoid redundant rolls listings indices parameters
        if (_resultsDatabase.some(record => record.roll.toLowerCase() === rollInput.trim().toLowerCase())) {
            return _triggerNotificationToast("Data Error: Registration Roll number identity already logged inside ledger!");
        }

        const scoresPayload = {
            tamil: parseInt(document.getElementById('mTamil').value) || 0,
            english: parseInt(document.getElementById('mEnglish').value) || 0,
            maths: parseInt(document.getElementById('mMaths').value) || 0,
            science: parseInt(document.getElementById('mScience').value) || 0,
            social: parseInt(document.getElementById('mSocial').value) || 0
        };

        const scoreBoundCheck = Object.values(scoresPayload).every(score => score >= 0 && score <= 100);
        if (!scoreBoundCheck) {
            return _triggerNotificationToast("Validation Error: Exam score inputs bounds must sit relative inside 0-100 values.");
        }

        const evaluatedEntityModelInstance = new AcademicResultRecord(rollInput, nameInput, scoresPayload);
        _resultsDatabase.push(evaluatedEntityModelInstance);
        _commitKernelStateToStorage();
        renderResultsTableMatrixUI();
        _triggerNotificationToast(`Computed marksheets indices for ${evaluatedEntityModelInstance.name} successfully cached.`);
        
        // Reset element parameters values logs fields
        document.getElementById('resName').value = ''; document.getElementById('resRoll').value = '';
        ['mTamil', 'mEnglish', 'mMaths', 'mScience', 'mSocial'].forEach(id => document.getElementById(id).value = '');
    };

    const renderResultsTableMatrixUI = () => {
        const tableBodyNode = document.querySelector('#resultsTable tbody');
        if (!tableBodyNode) return;
        tableBodyNode.innerHTML = '';

        _resultsDatabase.forEach(item => {
            const runtimeBadgeIndicatorClass = item.status === "PASS" ? "status-pass" : "status-fail";
            tableBodyNode.innerHTML += `<tr>
                <td><strong>${item.roll}</strong></td>
                <td>${item.name}</td>
                <td>${item.total}</td>
                <td>${item.average}%</td>
                <td><span class="grade-pill">${item.grade}</span></td>
                <td><span class="badge ${runtimeBadgeIndicatorClass}">${item.status}</span></td>
                <td><button class="btn-delete-icon" onclick="ApplicationKernel.purgeResultRecordIndex('${item.roll}')" title="Delete Record">🗑️</button></td>
            </tr>`;
        });
    };

    const purgeResultRecordIndex = (registrationIdTokenStr) => {
        _resultsDatabase = _resultsDatabase.filter(record => record.roll !== registrationIdTokenStr);
        _commitKernelStateToStorage();
        renderResultsTableMatrixUI();
        _triggerNotificationToast("Specified record entry dropped from active memory allocations.");
    };

    const filterResultTableUI = () => {
        const queryToken = document.getElementById('searchResult').value.toLowerCase();
        document.querySelectorAll('#resultsTable tbody tr').forEach(rowDomElement => {
            rowDomElement.style.display = rowDomElement.innerText.toLowerCase().includes(queryToken) ? "" : "none";
        });
    };

    // ==========================================
    // MODULE: WEEK 2 - COMPLIANCE ATTENDANCE PROCESSING
    // ==========================================
    const renderAttendanceVerificationMatrixUI = () => {
        const tableBodyNode = document.querySelector('#attendanceRollTable tbody');
        if (!tableBodyNode) return;
        tableBodyNode.innerHTML = '';

        _studentStaticRegistry.forEach(studentNode => {
            let matchesTotalDays = 0, loggedPresenceDays = 0;
            
            _attendanceDatabase.forEach(dailyRegistryBlock => {
                const innerMatch = dailyRegistryBlock.students.find(s => s.id === studentNode.id);
                if (innerMatch) {
                    matchesTotalDays++;
                    if (innerMatch.status === 'P') loggedPresenceDays++;
                }
            });

            const cumulativeComputedRate = matchesTotalDays > 0 ? Math.round((loggedPresenceDays / matchesTotalDays) * 100) : 100;
            const thresholdStyleClassIndicator = cumulativeComputedRate < 75 ? "compliance-alert" : "compliance-safe";

            tableBodyNode.innerHTML += `<tr>
                <td><strong>${studentNode.id}</strong></td>
                <td>${studentNode.name}</td>
                <td>
                    <div class="toggle-switch-wrapper">
                        <label class="status-btn-label">
                            <input type="radio" name="status_register_${studentNode.id}" value="P" checked> <span class="lbl-p">PRESENT</span>
                        </label>
                        <label class="status-btn-label">
                            <input type="radio" name="status_register_${studentNode.id}" value="A"> <span class="lbl-a">ABSENT</span>
                        </label>
                    </div>
                </td>
                <td><span class="metrics-indicator ${thresholdStyleClassIndicator}">${cumulativeComputedRate}%</span></td>
            </tr>`;
        });
    };

    const commitDailyAttendanceRegistry = () => {
        const targetedDateLog = document.getElementById('attendanceDate').value;
        if (!targetedDateLog) return _triggerNotificationToast("Validation Error: Please configure an operational date log timestamp mapping.");

        const interactiveStudentsStatusSet = [];
        _studentStaticRegistry.forEach(studentUnit => {
            const activeStatusRadioValue = document.querySelector(`input[name="status_register_${studentUnit.id}"]:checked`).value;
            interactiveStudentsStatusSet.push({ id: studentUnit.id, status: activeStatusRadioValue });
        });

        // Eliminate old transactional records collisions for identical date tags
        _attendanceDatabase = _attendanceDatabase.filter(entryRecord => entryRecord.date !== targetedDateLog);
        _attendanceDatabase.push({ date: targetedDateLog, students: interactiveStudentsStatusSet });
        
        _commitKernelStateToStorage();
        renderAttendanceVerificationMatrixUI();
        _triggerNotificationToast(`Attendance log matrices records securely committed for date index: ${targetedDateLog}`);
    };

    const triggerCSVDataExport = () => {
        if (_attendanceDatabase.length === 0) return _triggerNotificationToast("Operational Error: Zero transaction logs records detected inside local cache variables.");
        
        let schemaCSVPayloadString = "Data Log Date,Student Unique Key ID,Presence Flag Status\n";
        _attendanceDatabase.forEach(blockDay => {
            blockDay.students.forEach(unitStudent => {
                schemaCSVPayloadString += `${blockDay.date},${unitStudent.id},${unitStudent.status}\n`;
            });
        });

        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute('href', window.URL.createObjectURL(new Blob([schemaCSVPayloadString], { type: 'text/csv;charset=utf-8;' })));
        downloadAnchorNode.setAttribute('download', `Attendance_Schema_Export_${Date.now()}.csv`);
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        document.body.removeChild(downloadAnchorNode);
    };

    // ==========================================
    // MODULE: WEEK 3 - BROADCAST ENGINE LOGIC PIPELINE
    // ==========================================
    const handleNoticePublishing = () => {
        const headingTitle = document.getElementById('noticeTitle')?.value;
        const targetCategory = document.getElementById('noticeCategory')?.value;
        const narrativeDesc = document.getElementById('noticeDesc')?.value;
        const priorityPinState = document.getElementById('pinNotice')?.checked;

        if (!headingTitle || !narrativeDesc) {
            return _triggerNotificationToast("Validation Error: Heading title and message details content blocks are required payloads!");
        }

        const novelNoticeInstance = new BroadcastNoticeRecord(headingTitle, targetCategory, narrativeDesc, priorityPinState);
        _noticesDatabase.push(novelNoticeInstance);
        _commitKernelStateToStorage();
        renderNoticesBroadcastStreamFeedUI('All');
        _triggerNotificationToast("Broadcast payload successfully routed to institutional stream feeds channels.");

        // Clear view component properties parameters
        document.getElementById('noticeTitle').value = ''; document.getElementById('noticeDesc').value = '';
        document.getElementById('pinNotice').checked = false;
    };

    const renderNoticesBroadcastStreamFeedUI = (filterCriteriaKeyString) => {
        const feedStreamContainerDOMNode = document.getElementById('noticeCardsPool');
        if (!feedStreamContainerDOMNode) return;
        feedStreamContainerDOMNode.innerHTML = '';

        let processingDatasetArray = [..._noticesDatabase];
        if (filterCriteriaKeyString !== 'All') {
            processingDatasetArray = processingDatasetArray.filter(noticeItem => noticeItem.category === filterCriteriaKeyString);
        }

        // Chronological relative sort algorithm logic rules: float pinned item parameters up front layers
        processingDatasetArray.sort((alpha, beta) => (alpha.pinned === beta.pinned) ? 0 : alpha.pinned ? -1 : 1);

        if (processingDatasetArray.length === 0) {
            feedStreamContainerDOMNode.innerHTML = `<div class="empty-state-notice">No system operational broadcast directives found matching this filtration context.</div>`;
            return;
        }

        processingDatasetArray.forEach(noticeNodeItem => {
            const floatPinMarkerElementBadge = noticeNodeItem.pinned ? `<span class="pin-marker">📌 HIGH PRIORITY DIRECTIVE</span>` : '';
            feedStreamContainerDOMNode.innerHTML += `<div class="notice-card border-${noticeNodeItem.category.toLowerCase()}">
                <div class="card-meta">
                    <span class="notice-cat-tag category-${noticeNodeItem.category.toLowerCase()}">${noticeNodeItem.category}</span>
                    ${floatPinMarkerElementBadge}
                    <span class="notice-timestamp">${noticeNodeItem.date}</span>
                </div>
                <h3>${noticeNodeItem.title}</h3>
                <p>${noticeNodeItem.desc}</p>
                <button class="btn-clear-notice" onclick="ApplicationKernel.purgeNoticeBroadcastNode('${noticeNodeItem.id}')">Dismiss Announcement From Stream Channel</button>
            </div>`;
        });
    };

    const purgeNoticeBroadcastNode = (targetUniqueNoticeIdStr) => {
        _noticesDatabase = _noticesDatabase.filter(item => item.id !== targetUniqueNoticeIdStr);
        _commitKernelStateToStorage();
        renderNoticesBroadcastStreamFeedUI('All');
        _triggerNotificationToast("Selected notification dropped from broadcast streams channel rolls.");
    };

    const changeNoticeTabFilter = (categoryKeyTag, triggerDomButtonElement) => {
        document.querySelectorAll('.filter-tabs .tab-btn').forEach(btnElementNode => btnElementNode.classList.remove('active'));
        triggerDomButtonElement.classList.add('active');
        renderNoticesBroadcastStreamFeedUI(categoryKeyTag);
    };

    // ==========================================
    // INTRINSIC CONTEXT ENGINE BOOTSTRAPPING HOOKS REGISTER
    // ==========================================
    const bootstrapKernelRuntimeModuleLifecycle = () => {
        _hydrateKernelCacheState();

        // 1. Synchronize header component timestamp layout logic tracking clock properties parameters
        const dateTrackerElNode = document.getElementById('liveDateDisplay');
        if (dateTrackerElNode) {
            dateTrackerElNode.innerText = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
        }

        // 2. Synchronize main menu central metrics registry logs analytics triggers counters
        if (document.getElementById('totalResultsCount')) {
            document.getElementById('totalResultsCount').innerText = _resultsDatabase.length;
            document.getElementById('activeNoticesCount').innerText = _noticesDatabase.length;
            
            let accumulatedP = 0, accumulatedT = 0;
            _attendanceDatabase.forEach(dayRollBlock => {
                dayRollBlock.students.forEach(studentUnitNode => {
                    accumulatedT++;
                    if (studentUnitNode.status === 'P') accumulatedP++;
                });
            });
            document.getElementById('activeAttendanceCount').innerText = accumulatedT > 0 ? `${Math.round((accumulatedP / accumulatedT) * 100)}%` : '100%';
        }

        // 3. Conditional validation rendering indicators based on contexts routing paths
        if (document.getElementById('resultsTable')) renderResultsTableMatrixUI();
        if (document.getElementById('attendanceRollTable')) {
            document.getElementById('attendanceDate').valueAsDate = new Date();
            renderAttendanceVerificationMatrixUI();
        }
        if (document.getElementById('noticeCardsPool')) renderNoticesBroadcastStreamFeedUI('All');
    };

    // Publicly Exposed API Routing Endpoints Matrix Maps Mapping
    return {
        initializeKernel: bootstrapKernelRuntimeModuleLifecycle,
        handleResultSubmission: handleResultSubmission,
        purgeResultRecordIndex: purgeResultRecordIndex,
        filterResultTableUI: filterResultTableUI,
        commitDailyAttendanceRegistry: commitDailyAttendanceRegistry,
        triggerCSVDataExport: triggerCSVDataExport,
        handleNoticePublishing: handleNoticePublishing,
        purgeNoticeBroadcastNode: purgeNoticeBroadcastNode,
        changeNoticeTabFilter: changeNoticeTabFilter
    };
})();

// Initialize Bootstrap Initialization Layer Framework on Event Lifecycle Trigger
document.addEventListener("DOMContentLoaded", () => {
    ApplicationKernel.initializeKernel();
    console.log("Production Kernel Pipeline Hydrated and Initialized Successfully.");
});