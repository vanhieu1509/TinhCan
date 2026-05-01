$(document).ready(function () {
    // Cache DOM elements
    const $donviRadios = $("input[name=donvi]:radio");
    const $maxdv = $('#maxdv');
    const $phangiaidv = $('#phangiaidv');
    const $max = $('#max');
    const $dophangiai = $('#dophangiai');
    const $kq = $('#kq');
    const $kqn = $('#kqn');
    const $kqe = $('#kqe');
    const $kqmin = $('#kqmin');
    const $sscp = $('#sscp');
    const $btnCal = $('#btnCal');

    $donviRadios.change(function () {
        const donviVal = $('input[name=donvi]:checked').val();
        const text = donviVal == 1 ? 'g' : 'Kg';
        $maxdv.text(text);
        $phangiaidv.text(text);
    });

    $btnCal.click(function (e) {
        e.preventDefault();
        
        const maxValStr = $max.val();
        const dValStr = $dophangiai.val();
        
        if (!maxValStr || !dValStr) {
            alert("Vui lòng nhập đầy đủ mức cân lớn nhất và độ phân giải.");
            return;
        }

        const donvi = $('input[name=donvi]:checked').val();
        const dv = donvi == 1 ? 'g' : 'Kg';

        $kq.hide();
        $kqn.hide();
        $kqe.hide();
        $kqmin.hide();
        $sscp.empty();

        const max = convertDV(parseFloat(maxValStr), donvi);
        const d = convertDV(parseFloat(dValStr), donvi);
        
        const eValue = calE(d);
        const n = calN(max, eValue);
        const capchinhxacList = calCapChinhXac(eValue, n, d, donvi);

        if (capchinhxacList.length === 0) {
            $sscp.html('<span style="color:red; font-weight: 500;">Không tìm thấy cấp chính xác phù hợp.</span>');
            $kq.fadeIn();
            return;
        }

        $kqn.text('Số lần n : ' + n + ' ;').show();
        $kqe.text('Độ chia kiểm e : ' + uncovertDV(eValue, donvi) + ' ' + dv).show();
        $kqmin.show();

        const total = capchinhxacList.length;
        capchinhxacList.forEach((v, i) => {
            let khoang1, khoang2, khoang3;
            
            if (v.ccx === 'I') {
                khoang1 = 50000 * eValue + ' ' + dv;
                khoang2 = 200000 * eValue + ' ' + dv;
            } else if (v.ccx === 'II') {
                khoang1 = 5000 * eValue + ' ' + dv;
                khoang2 = 20000 * eValue + ' ' + dv;
                khoang3 = 100000 * eValue + ' ' + dv;
            } else if (v.ccx === 'III') {
                khoang1 = 500 * eValue + ' ' + dv;
                khoang2 = 2000 * eValue + ' ' + dv;
                khoang3 = 10000 * eValue + ' ' + dv;
            } else if (v.ccx === 'IV') {
                khoang1 = 50 * eValue + ' ' + dv;
                khoang2 = 200 * eValue + ' ' + dv;
                khoang3 = 1000 * eValue + ' ' + dv;
            }

            const sscp1 = 0.5 * eValue + ' ' + dv;
            const sscp2 = 1 * eValue + ' ' + dv;
            const nVal = 1.5 * eValue;
            
            // Format nVal nicely
            let sscp3 = Number.isInteger(nVal) ? nVal + ' ' + dv : parseFloat(nVal.toFixed(6)) + ' ' + dv;

            let str = `<strong>Giá trị min:</strong> ${v.min} ${dv} &nbsp;|&nbsp; <strong>Cấp chính xác:</strong> ${v.ccx}<br>`;
            
            if (v.ccx === 'I') {
                str += `<div style="margin-top: 8px;">Từ 0 < m &le; ${khoang1} : sscp &plusmn; ${sscp1}<br>
                        Từ ${khoang1} < m &le; ${khoang2} : sscp &plusmn; ${sscp2}<br>
                        Từ ${khoang2} < m : sscp &plusmn; ${sscp3}</div>`;
            } else {
                str += `<div style="margin-top: 8px;">Từ 0 < m &le; ${khoang1} : sscp &plusmn; ${sscp1}<br>
                        Từ ${khoang1} < m &le; ${khoang2} : sscp &plusmn; ${sscp2}<br>
                        Từ ${khoang2} < m &le; ${khoang3} : sscp &plusmn; ${sscp3}</div>`;
            }

            $sscp.append(`<div class="ccx-block">${str}</div>`);
            
            if (i !== total - 1) {
                $sscp.append('<div class="ccx-divider"><span>HOẶC</span></div>');
            }
        });
        
        $kq.fadeIn();
    });

    function calE(d) {
        if (d < 0.001) return 0.001;
        if (d >= 1) return d;
        for (let i = -10; i <= 10; i++) {
            let result = Math.pow(10, i);
            // using float comparison tolerance
            if (result > d + 1e-9 && result <= 10 * d + 1e-9) {
                return result;
            }
        }
        return d;
    }

    function calN(max, e) {
        return max / e;
    }

    function calCapChinhXac(e, n, d, donvi) {
        const result = [];

        if ((e >= 0.001) && (n >= 50000)) {
            result.push({ ccx: 'I', min: uncovertDV(100 * d, donvi) });
        }
        if ((e >= 0.001 && e <= 0.05) && (n >= 100 && n <= 100000)) {
            result.push({ ccx: 'II', min: uncovertDV(20 * d, donvi) });
        }
        if ((e >= 0.1) && (n >= 5000 && n <= 100000)) {
            result.push({ ccx: 'II', min: uncovertDV(50 * d, donvi) });
        }
        if ((e >= 0.1 && e <= 2) && (n >= 100 && n <= 10000)) {
            result.push({ ccx: 'III', min: uncovertDV(20 * d, donvi) });
        }
        if ((e >= 5) && (n >= 500 && n <= 10000)) {
            result.push({ ccx: 'III', min: uncovertDV(20 * d, donvi) });
        }
        if ((e >= 5) && (n >= 100 && n <= 1000)) {
            result.push({ ccx: 'IV', min: uncovertDV(10 * d, donvi) });
        }
        
        return result;
    }

    function convertDV(number, dv) {
        return dv == 2 ? number * 1000 : number;
    }

    function uncovertDV(number, dv) {
        return dv == 2 ? number / 1000 : number;
    }
});