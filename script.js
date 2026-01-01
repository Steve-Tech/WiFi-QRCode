{
    let qrcode = new QRCode(document.getElementById("qrcode"));

    function pctEncode(str) {
        if (!/^[\x20-\x7E]+$/.test(str)) {
            // Only 0x20-0x7E are allowed unencoded
            str = encodeURIComponent(str);
        }
        // Escape semicolons, which also aren't allowed unencoded
        return str.replace(/;/g, "%3B");
    }

    function generate() {
        const authType = document.querySelector(
            'input[name="type"]:checked'
        ).value;

        document.querySelectorAll(".wpa-only").forEach((elem) => {
            elem.disabled = authType !== "WPA";
            if (elem.disabled) {
                if (elem.type === "checkbox") elem.checked = false;
                else elem.value = "";
            }
        });
        document.querySelectorAll(".pw-only").forEach((elem) => {
            elem.disabled = authType === "";
            if (elem.disabled) {
                if (elem.type === "checkbox") elem.checked = false;
                else elem.value = "";
            }
        });
        document.querySelectorAll(".open-only").forEach((elem) => {
            elem.disabled = authType !== "";
            if (elem.disabled) {
                if (elem.type === "checkbox") elem.checked = false;
                else elem.value = "";
            }
        });

        const trdisable = document.querySelectorAll(
            'input[name="trdisable"]:checked'
        );
        const ssid = document.getElementById("ssid").value;
        const hidden = document.getElementById("hidden").value;
        const password = document.getElementById("password").value;
        const saePk = document.getElementById("saepk").value;
        const saeId = document.getElementById("saeid").value;

        let wifiString = `WIFI:`;
        let invalid = false;

        if (authType) {
            wifiString += `T:${authType};`;
            if (authType !== "WPA") {
                invalid = true;
            }
        }

        if (trdisable.length > 0) {
            bitmap = 0;
            trdisable.forEach((option) => {
                bitmap |= parseInt(option.value, 10);
            });
            wifiString += `R:${bitmap};`;
        }

        if (ssid) {
            wifiString += `S:${pctEncode(ssid)};`;
            document.getElementById("ssid").classList.remove("is-invalid");
        } else {
            invalid = true;
            document.getElementById("ssid").classList.add("is-invalid");
        }

        if (hidden && hidden !== "false") {
            wifiString += "H:true;";
        }

        if (saeId) {
            wifiString += `I:${pctEncode(saeId)};`;
        }

        if (password) {
            wifiString += `P:${pctEncode(password)};`;
        }

        if (saePk) {
            try {
                atob(saePk);
                document.getElementById("saepk").classList.remove("is-invalid");
                wifiString += `K:${saePk};`;
            } catch (e) {
                document.getElementById("saepk").classList.add("is-invalid");
            }
        }

        wifiString += ";";

        document.getElementById("wifi-string").value = wifiString;

        if (invalid) {
            document.getElementById("wifi-string").classList.add("is-invalid");
            document.getElementById("error-message").classList.remove("d-none");
        } else {
            document
                .getElementById("wifi-string")
                .classList.remove("is-invalid");
            document.getElementById("error-message").classList.add("d-none");
        }

        // Generate QR code
        qrcode.makeCode(wifiString);

        // Show the QR code container
        document.getElementById("qr-code-container").classList.remove("d-none");
    }

    generate();
    document.getElementById("wifi-form").addEventListener("input", generate);
}

document.getElementById("copy-btn").addEventListener("click", (e) => {
    const wifiString = document.getElementById("wifi-string").value;
    navigator.clipboard.writeText(wifiString).then(() => {
        e.target.innerText = "Copied!";
        setTimeout(() => (e.target.innerText = "Copy"), 1000);
    });
});
