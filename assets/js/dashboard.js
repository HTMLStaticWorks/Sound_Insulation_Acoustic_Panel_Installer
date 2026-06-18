document.addEventListener('DOMContentLoaded', () => {

  /* =========================================================================
     TAB SWITCHING
     ========================================================================= */
  const navLinks = document.querySelectorAll('.dash-nav-link[data-target]');
  const sections = document.querySelectorAll('.dash-section');

  window.switchTab = function(targetId) {
    // Update nav links
    navLinks.forEach(link => {
      if(link.getAttribute('data-target') === targetId) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    // Update sections
    sections.forEach(sec => {
      if(sec.id === targetId) {
        sec.classList.add('active');
      } else {
        sec.classList.remove('active');
      }
    });

    // Special case for map
    if(targetId === 'browse' && window.dashboardMap) {
      setTimeout(() => {
        window.dashboardMap.invalidateSize();
      }, 100);
    }
  };

  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = link.getAttribute('data-target');
      switchTab(target);
    });
  });

  /* =========================================================================
     LEAFLET MAP INIT
     ========================================================================= */
  const mapEl = document.getElementById('map');
  if(mapEl && typeof L !== 'undefined') {
    window.dashboardMap = L.map('map').setView([39.8283, -98.5795], 4); // Center of US

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap'
    }).addTo(window.dashboardMap);

    const locations = [
      { id: 1, name: "Studio A", lat: 34.0522, lng: -118.2437, type: "Recording Studio", nrc: "0.95" },
      { id: 2, name: "Nexus Tech HQ", lat: 40.7128, lng: -74.0060, type: "Corporate Office", nrc: "0.85" },
      { id: 3, name: "Private Cinema", lat: 25.7617, lng: -80.1918, type: "Home Theater", nrc: "0.90" }
    ];

    locations.forEach(loc => {
      const marker = L.marker([loc.lat, loc.lng]).addTo(window.dashboardMap);
      marker.on('click', () => {
        document.getElementById('location-detail').style.display = 'block';
        document.getElementById('loc-title').textContent = loc.name;
        document.getElementById('loc-type').textContent = loc.type;
        // Optionally scroll to detail card on mobile
      });
    });
  }

  /* =========================================================================
     CALENDAR LOGIC (MOCK)
     ========================================================================= */
  const calGrid = document.getElementById('cal-grid');
  if(calGrid) {
    // Generate 30 days
    for(let i=1; i<=30; i++) {
      const day = document.createElement('div');
      day.classList.add('cal-day');
      day.textContent = i;
      
      // Mock logic for booked/available
      if(i === 5 || i === 6 || i === 12 || i === 13 || i === 14) {
        day.classList.add('booked');
      } else {
        day.classList.add('available');
        day.addEventListener('click', () => {
          day.classList.toggle('selected');
          updateReserveBtn();
        });
      }
      
      calGrid.appendChild(day);
    }
  }

  function updateReserveBtn() {
    const selected = document.querySelectorAll('.cal-day.selected');
    const btn = document.getElementById('reserve-btn');
    if(btn) {
      btn.disabled = selected.length === 0;
    }
  }

  /* =========================================================================
     FILE UPLOAD DRAG & DROP
     ========================================================================= */
  const dropzone = document.getElementById('dropzone');
  const fileInput = document.getElementById('file-input');
  const fileList = document.getElementById('file-list');
  const fileError = document.getElementById('file-error');
  
  let selectedFiles = [];

  if(dropzone && fileInput) {
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
      dropzone.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
      e.preventDefault();
      e.stopPropagation();
    }

    ['dragenter', 'dragover'].forEach(eventName => {
      dropzone.addEventListener(eventName, () => dropzone.classList.add('dragover'), false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
      dropzone.addEventListener(eventName, () => dropzone.classList.remove('dragover'), false);
    });

    dropzone.addEventListener('drop', handleDrop, false);
    fileInput.addEventListener('change', handleFilesSelect, false);

    function handleDrop(e) {
      let dt = e.dataTransfer;
      let files = dt.files;
      handleFiles(files);
    }

    function handleFilesSelect(e) {
      let files = e.target.files;
      handleFiles(files);
    }

    function handleFiles(files) {
      fileError.style.display = 'none';
      const maxFiles = 5;
      const maxSizeBytes = 10 * 1024 * 1024; // 10MB
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];

      Array.from(files).forEach(file => {
        if(selectedFiles.length >= maxFiles) return;
        
        if(!allowedTypes.includes(file.type)) return;
        if(file.size > maxSizeBytes) return;
        
        selectedFiles.push(file);
      });
      
      renderFileList();
    }

    window.removeFile = function(index) {
      selectedFiles.splice(index, 1);
      renderFileList();
    };

    function renderFileList() {
      if(!fileList) return;
      fileList.innerHTML = '';
      selectedFiles.forEach((file, index) => {
        const item = document.createElement('div');
        item.className = 'file-item';
        item.innerHTML = `
          <div style="display: flex; align-items: center; gap: 8px;">
            <i class="ph ph-file" style="color: var(--color-primary);"></i>
            <span style="font-size: var(--size-caption);">${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)</span>
          </div>
          <button type="button" onclick="removeFile(${index})" style="background: none; border: none; color: var(--color-secondary); cursor: pointer;"><i class="ph ph-trash"></i></button>
        `;
        fileList.appendChild(item);
      });
    }

    /* UPLOAD FORM SUBMIT */
    const uploadForm = document.getElementById('upload-form');
    const submitBtn = document.getElementById('submit-upload');
    const subsTbody = document.getElementById('subs-tbody');

    if(uploadForm) {
      uploadForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Basic check if form is valid (from main.js validate-form logic)
        const invalidFields = uploadForm.querySelectorAll('.error');
        if(invalidFields.length > 0) return;

        if(selectedFiles.length === 0) {
          fileError.style.display = 'block';
          return;
        }

        // Mock Submission Success
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Submitting...';
        submitBtn.disabled = true;

        setTimeout(() => {
          submitBtn.textContent = 'Success! Added to Submissions.';
          submitBtn.style.backgroundColor = 'var(--color-primary)';
          
          // Add to table
          if(subsTbody) {
            const locSelect = uploadForm.querySelector('select');
            const locName = locSelect.options[locSelect.selectedIndex].text;
            const campName = uploadForm.querySelectorAll('input[type="text"]')[0].value;
            const today = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
            
            const tr = document.createElement('tr');
            tr.innerHTML = `
              <td>${locName}</td>
              <td>${campName}</td>
              <td>${today}</td>
              <td><span class="status-badge status-submitted">Submitted</span></td>
              <td>
                <a href="#" style="margin-right: 8px;"><i class="ph ph-eye"></i></a>
                <a href="#" style="color: var(--color-secondary);"><i class="ph ph-trash"></i></a>
              </td>
            `;
            // Insert at top
            subsTbody.insertBefore(tr, subsTbody.firstChild);
          }

          setTimeout(() => {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
            uploadForm.reset();
            selectedFiles = [];
            renderFileList();
            // Optional: switch to submissions tab
            // switchTab('submissions');
          }, 2000);
          
        }, 1500);
      });
    }
  }
});
