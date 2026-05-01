namespace api;
using Microsoft.AspNetCore.Mvc;
using model;

[ApiController]
[Route("api/v1/[controller]")]
public class ReservationController : ControllerBase
{
    [HttpPost]
    public IActionResult Create([FromBody] ReservationRequest request)
    {
        try {
            string code = ReservationModel.Create(request);
            return Ok(new { confirmationCode = code });
        } catch (Exception ex) {
            return BadRequest(new { error = ex.Message });
        }
    }

    [HttpGet("{code}")]
    public IActionResult Get(string code)
    {
        var res = ReservationModel.GetByConfirmationCode(code);
        return res == null ? NotFound() : Ok(res);
    }
}
