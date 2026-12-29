import importlib.util
spec=importlib.util.spec_from_file_location('refresh_13f','scripts/refresh-13f.py')
module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)
raw=b'<informationTable xmlns="http://www.sec.gov/edgar/document/thirteenf/informationtable"><infoTable><nameOfIssuer>Example</nameOfIssuer><titleOfClass>COM</titleOfClass><cusip>123456789</cusip><value>2500</value><shrsOrPrnAmt><sshPrnamt>25</sshPrnamt><sshPrnamtType>SH</sshPrnamtType></shrsOrPrnAmt></infoTable><infoTable><nameOfIssuer>Example</nameOfIssuer><titleOfClass>COM</titleOfClass><cusip>123456789</cusip><value>500</value><shrsOrPrnAmt><sshPrnamt>5</sshPrnamt><sshPrnamtType>SH</sshPrnamtType></shrsOrPrnAmt></infoTable><infoTable><nameOfIssuer>Example</nameOfIssuer><titleOfClass>COM</titleOfClass><cusip>123456789</cusip><value>9999</value><putCall>Put</putCall><shrsOrPrnAmt><sshPrnamt>99</sshPrnamt><sshPrnamtType>SH</sshPrnamtType></shrsOrPrnAmt></infoTable></informationTable>'
rows=module.parse_table(raw)
assert len(rows)==1 and rows[0]['shares']==30 and rows[0]['valueUsd']==3000
print('13F fixture passed: aggregate matching cash equity lines, exclude options.')
